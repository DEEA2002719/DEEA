import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "../data/profile";

export type VoiceConnectionState = "idle" | "connecting" | "connected";

export interface TranscriptMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  isFinal: boolean;
}

function float32ToBase64Pcm(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.2);
}

export function useDeeaLive(language: LanguageCode) {
  const [connectionState, setConnectionState] =
    useState<VoiceConnectionState>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSendingText, setIsSendingText] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const isMutedRef = useRef(false);
  const languageRef = useRef<LanguageCode>(language);
  const inputLevelRef = useRef(0);
  const outputLevelRef = useRef(0);

  useEffect(() => {
    languageRef.current = language;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "context", lang: language }));
    }
  }, [language]);

  const stopQueuedAudio = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    outputLevelRef.current = 0;
    setIsSpeaking(false);
  }, []);

  const cleanupAudioAndSocket = useCallback(() => {
    stopQueuedAudio();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      if (
        wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING
      ) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }

    inputLevelRef.current = 0;
    outputLevelRef.current = 0;
    isMutedRef.current = false;
    setIsMuted(false);
    setIsSpeaking(false);
    setConnectionState("idle");
  }, [stopQueuedAudio]);

  useEffect(() => {
    return () => {
      cleanupAudioAndSocket();
    };
  }, [cleanupAudioAndSocket]);

  const playAudioChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const float32 = base64PcmToFloat32(base64Audio);
    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + buffer.duration;

    outputLevelRef.current = Math.max(outputLevelRef.current, computeRms(float32));
    setIsSpeaking(true);

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        outputLevelRef.current = 0;
        setIsSpeaking(false);
      }
    };

    source.start(startAt);
  }, []);

  const appendStreamingTranscript = useCallback(
    (role: "user" | "assistant", chunk: string) => {
      if (!chunk) return;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === role && !last.isFinal) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: last.text + chunk,
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role,
            text: chunk,
            isFinal: false,
          },
        ];
      });
    },
    []
  );

  const finalizeTranscripts = useCallback(() => {
    setMessages((prev) =>
      prev.map((m) => (m.isFinal ? m : { ...m, isFinal: true }))
    );
  }, []);

  const startSession = useCallback(
    async (initialPrompt?: string) => {
      if (connectionState !== "idle") return;
      setError(null);
      setConnectionState("connecting");

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(
            "Microphone capture is not supported in this browser. You can still type below."
          );
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        mediaStreamRef.current = stream;

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;
        nextStartTimeRef.current = outputCtx.currentTime;

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const greetFlag = initialPrompt ? "0" : "1";
        const ws = new WebSocket(
          `${protocol}//${window.location.host}/live?lang=${languageRef.current}&greet=${greetFlag}`
        );
        wsRef.current = ws;

        ws.onopen = () => {
          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          sourceNodeRef.current = source;
          processorRef.current = processor;

          // Keep graph active without echoing user mic back through speakers
          const silentGain = inputCtx.createGain();
          silentGain.gain.value = 0;

          processor.onaudioprocess = (event) => {
            if (isMutedRef.current) {
              inputLevelRef.current = 0;
              return;
            }
            const channelData = event.inputBuffer.getChannelData(0);
            inputLevelRef.current = computeRms(channelData);

            if (ws.readyState === WebSocket.OPEN) {
              const base64 = float32ToBase64Pcm(channelData);
              ws.send(JSON.stringify({ type: "audio", audio: base64 }));
            }
          };

          source.connect(processor);
          processor.connect(silentGain);
          silentGain.connect(inputCtx.destination);
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data) as {
              type?: string;
              audio?: string;
              text?: string;
              message?: string;
            };

            if (msg.type === "ready") {
              setConnectionState("connected");
              if (initialPrompt && ws.readyState === WebSocket.OPEN) {
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `user-${Date.now()}`,
                    role: "user",
                    text: initialPrompt,
                    isFinal: true,
                  },
                ]);
                ws.send(JSON.stringify({ type: "text", text: initialPrompt }));
              }
            } else if (msg.type === "audio" && msg.audio) {
              playAudioChunk(msg.audio);
            } else if (msg.type === "inputTranscript" && msg.text) {
              appendStreamingTranscript("user", msg.text);
            } else if (msg.type === "outputTranscript" && msg.text) {
              appendStreamingTranscript("assistant", msg.text);
            } else if (msg.type === "interrupted") {
              stopQueuedAudio();
              finalizeTranscripts();
            } else if (msg.type === "turnComplete") {
              finalizeTranscripts();
            } else if (msg.type === "error") {
              setError(msg.message || "Voice connection encountered an error.");
              cleanupAudioAndSocket();
            } else if (msg.type === "closed") {
              cleanupAudioAndSocket();
            }
          } catch (err) {
            console.error("Failed to parse WebSocket message:", err);
          }
        };

        ws.onerror = () => {
          setError("Could not establish real-time voice connection.");
          cleanupAudioAndSocket();
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            cleanupAudioAndSocket();
          }
        };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to access microphone or start voice session.";
        setError(message);
        cleanupAudioAndSocket();
      }
    },
    [
      appendStreamingTranscript,
      cleanupAudioAndSocket,
      connectionState,
      finalizeTranscripts,
      playAudioChunk,
      stopQueuedAudio,
    ]
  );

  const toggleMute = useCallback(() => {
    const next = !isMutedRef.current;
    isMutedRef.current = next;
    setIsMuted(next);
    if (next) {
      inputLevelRef.current = 0;
    }
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      setError(null);

      // If voice session is live, send into Gemini Live so Deea answers aloud
      if (
        connectionState === "connected" &&
        wsRef.current?.readyState === WebSocket.OPEN
      ) {
        finalizeTranscripts();
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            role: "user",
            text: trimmed,
            isFinal: true,
          },
        ]);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
        return;
      }

      // Otherwise use silent text chat endpoint (gemini-4-hydrogen)
      const userMsg: TranscriptMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: trimmed,
        isFinal: true,
      };
      const snapshot = [...messages, userMsg];
      setMessages(snapshot);
      setIsSendingText(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            lang: languageRef.current,
            history: messages.map((m) => ({
              role: m.role,
              text: m.text,
            })),
          }),
        });
        const data = (await response.json()) as {
          reply?: string;
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error || "Unable to reach Deea.");
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            text: data.reply || "",
            isFinal: true,
          },
        ]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to send message."
        );
      } finally {
        setIsSendingText(false);
      }
    },
    [connectionState, finalizeTranscripts, messages]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    connectionState,
    isMuted,
    isSpeaking,
    isSendingText,
    error,
    messages,
    inputLevelRef,
    outputLevelRef,
    startSession,
    stopSession: cleanupAudioAndSocket,
    toggleMute,
    sendMessage,
    clearMessages,
    dismissError: () => setError(null),
  };
}
