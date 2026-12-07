import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { Mic, MicOff, Square } from "lucide-react";
import type { VoiceConnectionState } from "../hooks/useDeeaLive";

interface VoicePresenceOrbProps {
  connectionState: VoiceConnectionState;
  isSpeaking: boolean;
  isMuted: boolean;
  inputLevelRef: MutableRefObject<number>;
  outputLevelRef: MutableRefObject<number>;
  onToggle: () => void;
  ariaLabel: string;
}

export function VoicePresenceOrb({
  connectionState,
  isSpeaking,
  isMuted,
  inputLevelRef,
  outputLevelRef,
  onToggle,
  ariaLabel,
}: VoicePresenceOrbProps) {
  const outerRingRef = useRef<HTMLDivElement | null>(null);
  const middleRingRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let smoothed = 0;

    const animate = () => {
      const target =
        connectionState === "connected"
          ? Math.max(
              isMuted ? 0 : inputLevelRef.current,
              outputLevelRef.current
            )
          : 0;

      smoothed += (target - smoothed) * 0.18;

      if (outerRingRef.current) {
        const scale = 1 + smoothed * 0.24;
        const opacity =
          connectionState === "connected" ? 0.24 + smoothed * 0.45 : 0.12;
        outerRingRef.current.style.transform = `scale(${scale.toFixed(4)})`;
        outerRingRef.current.style.opacity = opacity.toFixed(3);
      }

      if (middleRingRef.current) {
        const scale = 1 + smoothed * 0.13;
        const opacity =
          connectionState === "connected" ? 0.35 + smoothed * 0.4 : 0.18;
        middleRingRef.current.style.transform = `scale(${scale.toFixed(4)})`;
        middleRingRef.current.style.opacity = opacity.toFixed(3);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [connectionState, isMuted, inputLevelRef, outputLevelRef]);

  return (
    <div className="relative flex items-center justify-center py-6">
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Outer reactive hairline ring */}
        <div
          ref={outerRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-[#1C1917]/20 transition-opacity duration-200"
        />

        {/* Middle reactive hairline ring */}
        <div
          ref={middleRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full border border-[#2C3B32]/30 transition-opacity duration-200"
        />

        {/* Core tactile focal button */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={ariaLabel}
          className={`group relative flex h-28 w-28 flex-col items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
            connectionState === "connected"
              ? isSpeaking
                ? "border-[#2C3B32] bg-[#2C3B32] text-[#FAF7F2] shadow-sm"
                : "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] shadow-sm"
              : connectionState === "connecting"
                ? "border-[#1C1917]/40 bg-[#F3EDE2] text-[#1C1917]"
                : "border-[#1C1917]/20 bg-[#FAF7F2] text-[#1C1917] hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]"
          }`}
        >
          {connectionState === "connected" ? (
            isMuted ? (
              <MicOff className="h-5 w-5" strokeWidth={1.6} />
            ) : (
              <Square className="h-4 w-4 fill-current" strokeWidth={1.6} />
            )
          ) : (
            <Mic className="h-5 w-5" strokeWidth={1.6} />
          )}
          <span className="mt-2 font-display text-sm tracking-wide italic">
            {connectionState === "connected"
              ? "Stop"
              : connectionState === "connecting"
                ? "..."
                : "Deea"}
          </span>
        </button>
      </div>
    </div>
  );
}
