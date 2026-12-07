import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Download,
  FileText,
  Mail,
  MapPin,
  Mic,
  MicOff,
  Phone,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import {
  ANDREA_CONTACT,
  PROFILE_CONTENT,
  type LanguageCode,
} from "./data/profile";
import { useDeeaLive } from "./hooks/useDeeaLive";
import { VoicePresenceOrb } from "./components/VoicePresenceOrb";

const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ro", label: "Română" },
];

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [textInput, setTextInput] = useState("");
  const [isCvOpen, setIsCvOpen] = useState(false);

  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const t = PROFILE_CONTENT[language];

  const {
    connectionState,
    isMuted,
    isSpeaking,
    isSendingText,
    error,
    messages,
    inputLevelRef,
    outputLevelRef,
    startSession,
    stopSession,
    toggleMute,
    sendMessage,
    clearMessages,
    dismissError,
  } = useDeeaLive(language);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSendingText]);

  useEffect(() => {
    if (!isCvOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCvOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCvOpen]);

  const handlePrimaryVoiceToggle = () => {
    if (connectionState === "idle") {
      void startSession();
    } else {
      stopSession();
    }
  };

  const handleTextSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isSendingText) return;
    const value = textInput;
    setTextInput("");
    await sendMessage(value);
  };

  const handleStarterClick = async (prompt: string) => {
    if (connectionState === "connected") {
      await sendMessage(prompt);
    } else if (connectionState === "idle") {
      await startSession(prompt);
    }
  };

  const studioStatusText =
    connectionState === "connecting"
      ? t.studio.statusConnecting
      : connectionState === "connected"
        ? isMuted
          ? t.studio.statusMuted
          : isSpeaking
            ? t.studio.statusSpeaking
            : t.studio.statusListening
        : t.studio.statusIdle;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] antialiased">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#1C1917]/10 bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-6 py-4 md:px-10">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#deea"
            className="font-display text-2xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            {ANDREA_CONTACT.name}
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm text-[#655F58]"
          >
            <a
              href="#deea"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.deea}
            </a>
            <a
              href="#experience"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.experience}
            </a>
            <a
              href="#education"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.education}
            </a>
            <a
              href="#contact"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryVoiceToggle}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                connectionState === "idle"
                  ? "bg-[#1C1917] text-[#FAF7F2] hover:bg-[#2C3B32]"
                  : "border border-[#1C1917]/25 bg-[#F3EDE2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2]"
              }`}
            >
              {connectionState === "idle" ? (
                <Mic className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Square className="h-3 w-3 fill-current" strokeWidth={1.75} />
              )}
              <span>
                {connectionState === "idle" ? t.nav.ctaStart : t.nav.ctaStop}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 md:px-10">
        {/* Hero Split & Deea Trilingual Voice Studio */}
        <section id="deea" className="pt-12 pb-16 md:pt-16 md:pb-20">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Left Editorial Column */}
            <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
              <div>
                <p className="text-xs tracking-wide text-[#655F58]">
                  {t.hero.meta}
                </p>

                <h1
                  className="mt-5 font-display text-[clamp(2.65rem,4.6vw,4.15rem)] leading-[1.06] font-normal tracking-tight text-[#1C1917]"
                  style={{ textWrap: "balance" }}
                >
                  {t.hero.title}
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#655F58]">
                  {t.hero.subtitle}
                </p>

                {/* Primary Controls */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrimaryVoiceToggle}
                    disabled={connectionState === "connecting"}
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#2C3B32] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {connectionState === "idle" ? (
                      <>
                        <Mic className="h-4 w-4" strokeWidth={1.75} />
                        <span>{t.hero.speakButton}</span>
                      </>
                    ) : connectionState === "connecting" ? (
                      <span>{t.hero.connectingButton}</span>
                    ) : (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>{t.hero.stopButton}</span>
                      </>
                    )}
                  </button>

                  {connectionState === "connected" && (
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1C1917]/20 bg-[#FAF7F2] px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isMuted ? (
                        <>
                          <MicOff className="h-4 w-4" strokeWidth={1.75} />
                          <span>{t.hero.unmuteButton}</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4" strokeWidth={1.75} />
                          <span>{t.hero.muteButton}</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsCvOpen(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1C1917]/15 px-4 py-2.5 text-sm text-[#1C1917] transition-colors hover:border-[#1C1917]/40 hover:bg-[#F3EDE2]/60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-[#655F58]" strokeWidth={1.75} />
                    <span>{t.hero.viewCv}</span>
                  </button>
                </div>
              </div>

              {/* Language Switcher Toolbar placed in Hero Workspace */}
              <div className="mt-10 border-t border-[#1C1917]/10 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#655F58]">
                    {t.studio.voiceLabel}
                  </span>
                  <div
                    role="group"
                    aria-label="Language"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F3EDE2] p-1"
                  >
                    {LANGUAGE_OPTIONS.map((option) => {
                      const active = language === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => setLanguage(option.code)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? "bg-[#FAF7F2] text-[#1C1917] shadow-xs"
                              : "text-[#655F58] hover:text-[#1C1917]"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Minimalist Voice Studio */}
            <div className="lg:col-span-6">
              <div className="flex h-full min-h-[480px] flex-col justify-between rounded-2xl border border-[#1C1917]/10 bg-[#F3EDE2]/75 p-6 md:p-8">
                {/* Studio Header */}
                <div className="flex items-center justify-between gap-4 border-b border-[#1C1917]/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                      {t.studio.assistantName}
                    </h2>
                    <p className="text-xs text-[#655F58]">{studioStatusText}</p>
                  </div>

                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={clearMessages}
                      title="Clear transcript"
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[#655F58] transition-colors hover:bg-[#FAF7F2] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>

                {/* Reactive Voice Presence + Transcript */}
                <div className="flex flex-1 flex-col justify-between py-2">
                  <VoicePresenceOrb
                    connectionState={connectionState}
                    isSpeaking={isSpeaking}
                    isMuted={isMuted}
                    inputLevelRef={inputLevelRef}
                    outputLevelRef={outputLevelRef}
                    onToggle={handlePrimaryVoiceToggle}
                    ariaLabel={
                      connectionState === "idle"
                        ? t.hero.speakButton
                        : t.hero.stopButton
                    }
                  />

                  {error && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-[#1C1917]/20 bg-[#FAF7F2] px-4 py-3 text-xs text-[#1C1917]"
                    >
                      <span>{error}</span>
                      <button
                        type="button"
                        onClick={dismissError}
                        aria-label={t.sections.closeLabel}
                        className="text-[#655F58] hover:text-[#1C1917] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {messages.length === 0 ? (
                    <div className="space-y-3 pt-2">
                      <p className="text-center text-xs text-[#655F58]">
                        {t.studio.emptyPromptHint}
                      </p>
                      <div className="flex flex-col gap-2">
                        {t.studio.starters.map((starter) => (
                          <button
                            key={starter}
                            type="button"
                            onClick={() => void handleStarterClick(starter)}
                            className="w-full rounded-lg border border-[#1C1917]/10 bg-[#FAF7F2]/80 px-4 py-2.5 text-left text-xs text-[#1C1917] transition-colors hover:border-[#1C1917]/30 hover:bg-[#FAF7F2] cursor-pointer"
                          >
                            {starter}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-52 space-y-3 overflow-y-auto pr-1">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className="border-t border-[#1C1917]/8 pt-2.5 first:border-t-0 first:pt-0"
                        >
                          <p className="text-[11px] font-medium text-[#655F58]">
                            {msg.role === "user"
                              ? t.studio.youLabel
                              : t.studio.deeaLabel}
                          </p>
                          <p className="mt-0.5 text-sm leading-relaxed text-[#1C1917]">
                            {msg.text}
                          </p>
                        </div>
                      ))}
                      {isSendingText && (
                        <div className="border-t border-[#1C1917]/8 pt-2.5">
                          <p className="text-[11px] font-medium text-[#655F58]">
                            {t.studio.deeaLabel}
                          </p>
                          <p className="mt-0.5 text-sm italic text-[#655F58]">
                            ...
                          </p>
                        </div>
                      )}
                      <div ref={transcriptEndRef} />
                    </div>
                  )}
                </div>

                {/* Minimal Text Input */}
                <form
                  onSubmit={handleTextSubmit}
                  className="mt-4 flex items-center gap-2 border-t border-[#1C1917]/10 pt-4"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={
                      connectionState === "connected"
                        ? t.studio.inputPlaceholderVoice
                        : t.studio.inputPlaceholderText
                    }
                    className="h-10 flex-1 rounded-lg border border-[#1C1917]/15 bg-[#FAF7F2] px-3.5 text-sm text-[#1C1917] placeholder:text-[#655F58]/70 focus:border-[#1C1917] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!textInput.trim() || isSendingText}
                    aria-label={t.studio.sendLabel}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#1C1917] text-[#FAF7F2] transition-colors hover:bg-[#2C3B32] disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Highlights Strip below Hero Split */}
          <div className="mt-14 grid grid-cols-1 gap-8 border-y border-[#1C1917]/10 py-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.highlights.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <p className="text-xs tabular-nums text-[#655F58]">
                  {item.label}
                </p>
                <p className="font-display text-2xl font-medium text-[#1C1917]">
                  {item.value}
                </p>
                <p className="text-sm text-[#655F58]">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="py-16 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2
                className="font-display text-3xl font-normal tracking-tight text-[#1C1917] md:text-4xl"
                style={{ textWrap: "balance" }}
              >
                {t.sections.experienceTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#655F58]">
                {t.sections.experienceLead}
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[#1C1917]/10 border-t border-b border-[#1C1917]/10">
                {t.experiences.map((exp) => (
                  <article
                    key={`${exp.period}-${exp.organization}`}
                    className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="sm:col-span-4">
                      <p className="text-xs tabular-nums text-[#655F58]">
                        {exp.period}
                      </p>
                    </div>
                    <div className="sm:col-span-8">
                      <h3 className="font-display text-2xl font-medium text-[#1C1917]">
                        {exp.role}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-[#2C3B32]">
                        {exp.organization}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#655F58]">
                        {exp.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Education & Profile Section */}
        <section
          id="education"
          className="border-t border-[#1C1917]/10 py-16 md:py-20"
        >
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            {/* Academic Formation */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-normal tracking-tight text-[#1C1917] md:text-4xl">
                {t.sections.educationTitle}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#655F58]">
                {t.sections.educationLead}
              </p>

              <div className="mt-8 divide-y divide-[#1C1917]/10 border-t border-b border-[#1C1917]/10">
                {t.education.map((edu) => (
                  <div
                    key={`${edu.period}-${edu.institution}`}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <p className="text-xs tabular-nums text-[#655F58] sm:col-span-4">
                      {edu.period}
                    </p>
                    <div className="sm:col-span-8">
                      <h3 className="font-display text-2xl font-medium text-[#1C1917]">
                        {edu.degree}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#2C3B32]">
                        {edu.institution}
                      </p>
                      <p className="mt-2 text-sm text-[#655F58]">
                        {edu.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Profile & Capabilities (Zero-Pill Typographic Presentation) */}
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-normal tracking-tight text-[#1C1917] md:text-4xl">
                {t.sections.profileTitle}
              </h2>

              <dl className="mt-8 divide-y divide-[#1C1917]/10 border-t border-b border-[#1C1917]/10">
                <div className="py-5">
                  <dt className="text-xs text-[#655F58]">
                    {t.sections.languagesLabel}
                  </dt>
                  <dd className="mt-2 text-base font-medium text-[#1C1917]">
                    {t.languagesList.join(" · ")}
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs text-[#655F58]">
                    {t.sections.qualitiesLabel}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                    {t.qualitiesList.join(" · ")}
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs text-[#655F58]">
                    {t.sections.skillsLabel}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                    {t.skillsList.join(" · ")}
                  </dd>
                </div>

                <div className="py-5">
                  <dt className="text-xs text-[#655F58]">
                    {t.sections.interestsLabel}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-[#1C1917]">
                    {t.interestsList.join(" · ")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="border-t border-[#1C1917]/10 py-16 md:py-20"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-normal tracking-tight text-[#1C1917] md:text-4xl">
                {t.sections.contactTitle}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#655F58]">
                {t.sections.contactLead}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrimaryVoiceToggle}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#2C3B32] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mic className="h-4 w-4" strokeWidth={1.75} />
                  <span>
                    {connectionState === "idle"
                      ? t.nav.ctaStart
                      : t.nav.ctaStop}
                  </span>
                </button>
                <a
                  href={ANDREA_CONTACT.cvPath}
                  download="CV_Andrea_Veletean.pdf"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1C1917]/20 px-4 py-2.5 text-sm text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  <span>{t.hero.downloadCv}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <dl className="divide-y divide-[#1C1917]/10 border-t border-b border-[#1C1917]/10">
                <div className="flex items-center justify-between gap-4 py-5">
                  <dt className="flex items-center gap-2.5 text-xs text-[#655F58]">
                    <Mail className="h-4 w-4" strokeWidth={1.6} />
                    <span>{t.sections.emailLabel}</span>
                  </dt>
                  <dd>
                    <a
                      href={`mailto:${ANDREA_CONTACT.email}`}
                      className="text-sm font-medium text-[#1C1917] hover:underline underline-offset-4"
                    >
                      {ANDREA_CONTACT.email}
                    </a>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-5">
                  <dt className="flex items-center gap-2.5 text-xs text-[#655F58]">
                    <Phone className="h-4 w-4" strokeWidth={1.6} />
                    <span>{t.sections.phoneLabel}</span>
                  </dt>
                  <dd>
                    <a
                      href={`tel:${ANDREA_CONTACT.phone.replace(/\s+/g, "")}`}
                      className="text-sm font-medium tabular-nums text-[#1C1917] hover:underline underline-offset-4"
                    >
                      {ANDREA_CONTACT.phone}
                    </a>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-5">
                  <dt className="flex items-center gap-2.5 text-xs text-[#655F58]">
                    <MapPin className="h-4 w-4" strokeWidth={1.6} />
                    <span>{t.sections.addressLabel}</span>
                  </dt>
                  <dd className="text-sm text-[#1C1917]">
                    {ANDREA_CONTACT.address}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1C1917]/10 py-8">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-[#655F58] md:px-10">
          <span>{t.footerNote}</span>
          <span>2026</span>
        </div>
      </footer>

      {/* Minimalist CV Preview Modal */}
      {isCvOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.sections.cvModalTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
          onClick={() => setIsCvOpen(false)}
        >
          <div
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#1C1917]/15 bg-[#FAF7F2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#1C1917]/10 px-6 py-4">
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                {t.sections.cvModalTitle}
              </h2>
              <div className="flex items-center gap-3">
                <a
                  href={ANDREA_CONTACT.cvPath}
                  download="CV_Andrea_Veletean.pdf"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1C1917]/20 px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917] whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.hero.downloadCv}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsCvOpen(false)}
                  aria-label={t.sections.closeLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1C1917]/15 text-[#1C1917] transition-colors hover:bg-[#F3EDE2] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <iframe
              src={ANDREA_CONTACT.cvPath}
              title={t.sections.cvModalTitle}
              className="h-full w-full flex-1 bg-[#F3EDE2]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
