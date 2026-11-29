import { ArrowUpRight, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useContactBuilder } from '../hooks/useContactBuilder';
import {
  CONTACT_CHANNELS,
  ContactAnchors,
  ContactChannelBuildState,
  ContactChannelRecord,
  PLACEHOLDER_EMAIL,
} from '../types/contact';
import { ContactLogo } from './ContactLogos';

interface ContactSectionProps {
  onSectionEnterView?: () => void;
  arranged?: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sliceChars(text: string, progress: number): string {
  if (progress <= 0) return '';
  if (progress >= 1) return text;
  const count = Math.min(text.length, Math.max(1, Math.ceil(progress * text.length)));
  return text.slice(0, count);
}

interface ContactChannelCardProps {
  channel: ContactChannelRecord;
  build: ContactChannelBuildState;
  setChannelRef: (el: HTMLDivElement | null) => void;
}

function ContactChannelCard({
  channel,
  build,
  setChannelRef,
}: ContactChannelCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    infoProgress,
    infoTyping,
    logoProgress,
    styleProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const styled = styleProgress > 0.25;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;

  const visibleLabel = sliceChars(channel.label, Math.min(1, infoProgress * 1.8));
  const visibleValue = sliceChars(
    channel.value,
    Math.max(0, (infoProgress - 0.22) / 0.78)
  );

  const borderColor = interactiveHover
    ? channel.borderHover
    : styled
      ? channel.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.12)'
        : 'transparent';

  const boxShadow = interactiveHover
    ? channel.glowHover
    : styled
      ? '0 16px 36px -24px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setChannelRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex flex-1"
      style={{
        transform:
          offsetX !== 0 || offsetY !== 0
            ? `translate3d(${offsetX}px, ${offsetY}px, 0)`
            : undefined,
      }}
    >
      <a
        href={channel.href}
        target={channel.external ? '_blank' : undefined}
        rel={channel.external ? 'noopener noreferrer' : undefined}
        tabIndex={surfaceOpacity >= 0.95 ? 0 : -1}
        className="group/chan relative flex w-full items-center gap-4 overflow-hidden rounded-2xl px-5 py-5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4A261] sm:gap-5 sm:px-6"
        style={{
          opacity: surfaceOpacity > 0 ? 1 : 0,
          backgroundColor:
            surfaceOpacity > 0
              ? `rgba(20, 25, 35, ${(surfaceOpacity * 0.93).toFixed(3)})`
              : 'transparent',
          border: `1.5px solid ${borderColor}`,
          boxShadow,
          transform: interactiveHover ? 'translate3d(4px, 0, 0)' : undefined,
        }}
      >
        {/* Top Shimmer styled by Logo/Styling Cursor */}
        {styleProgress > 0.05 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{
              opacity: interactiveHover ? 0.95 : styleProgress * 0.72,
              background: `linear-gradient(90deg, ${channel.accentHex} 0%, ${channel.accentHex}40 48%, transparent 88%)`,
            }}
          />
        )}

        {/* Official Brand Logo Medallion */}
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-all duration-300"
          style={{
            backgroundColor:
              logoProgress > 0.1 ? 'rgba(13, 17, 26, 0.92)' : 'transparent',
            border: `1px solid ${
              logoProgress > 0.1 ? `${channel.accentHex}40` : 'transparent'
            }`,
            opacity: logoProgress > 0 ? 1 : 0,
            transform: logoProgress > 0 ? 'scale(1)' : 'scale(0.84)',
          }}
        >
          <ContactLogo id={channel.id} className="h-9 w-9" />
        </div>

        {/* Contact Label & Address / URL */}
        <div className="min-w-0 flex-1">
          <div className="relative text-[16px] leading-tight tracking-[0.06em]">
            <span className="invisible select-none" aria-hidden="true">
              {channel.label}
            </span>
            {visibleLabel && (
              <span
                className="absolute inset-0 block"
                style={{ color: channel.accentHex }}
              >
                {visibleLabel}
              </span>
            )}
          </div>

          <div className="relative mt-1 truncate text-[21px] leading-snug tracking-[0.015em] text-[#F5F0E6] transition-colors duration-200 group-hover/chan:text-white sm:text-[22px]">
            <span className="invisible select-none" aria-hidden="true">
              {channel.value}
            </span>
            {visibleValue && (
              <span className="absolute inset-0 block truncate">
                {visibleValue}
                {infoTyping && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.78em] w-[2px] translate-y-[0.08em] align-baseline"
                    style={{ backgroundColor: channel.accentHex }}
                  />
                )}
              </span>
            )}
          </div>
        </div>

        <ArrowUpRight
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-[#8E96A8] transition-all duration-200 group-hover/chan:translate-x-0.5 group-hover/chan:-translate-y-0.5 group-hover/chan:text-[#F5F0E6]"
          style={{ opacity: styleProgress > 0.2 ? 1 : 0 }}
        />
      </a>

      {/* Temporary wireframe container drawn by the channel's info cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: `${channel.accentHex}CC`,
            backgroundColor: `${channel.accentHex}0A`,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: channel.accentHex }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: channel.accentHex }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: channel.accentHex }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: channel.accentHex }}
          />

          {frameProgress < 1 && frameDimensions.width > 64 && (
            <span
              className="absolute right-2.5 bottom-2 rounded px-1.5 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: channel.accentHex }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string; smtpUnconfigured?: boolean };

export function ContactSection({
  onSectionEnterView,
  arranged = false,
}: ContactSectionProps) {
  const anchorsRef = useRef<ContactAnchors>({
    section: null,
    heading: null,
    channels: [null, null, null],
    form: null,
  });

  const { state, triggerBuild } = useContactBuilder(anchorsRef);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: 'idle' });

  const setSectionRef = useCallback((el: HTMLElement | null) => {
    anchorsRef.current.section = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.heading = el;
  }, []);

  const setChannelRef = useCallback(
    (index: 0 | 1 | 2) => (el: HTMLDivElement | null) => {
      anchorsRef.current.channels[index] = el;
    },
    []
  );

  const setFormRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.form = el;
  }, []);

  // Trigger the 10-cursor construction once when Contact enters view
  useEffect(() => {
    if (arranged) return;
    const el = anchorsRef.current.section;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.22) {
            triggerBuild();
            onSectionEnterView?.();
          }
        }
      },
      { threshold: [0.22, 0.45] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [arranged, triggerBuild, onSectionEnterView]);

  const validateForm = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName) {
      next.name = 'Please enter your name.';
    } else if (trimmedName.length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      next.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!trimmedMsg) {
      next.message = 'Please enter your message.';
    } else if (trimmedMsg.length < 5) {
      next.message = 'Message must be at least 5 characters.';
    }

    return next;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState({ kind: 'idle' });
      return;
    }

    setErrors({});
    setSubmitState({ kind: 'submitting' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        code?: string;
        field?: keyof FormErrors;
      };

      if (response.ok && payload.ok) {
        setSubmitState({
          kind: 'success',
          message:
            payload.message || 'Your message has been sent successfully!',
        });
        setName('');
        setEmail('');
        setMessage('');
        return;
      }

      if (payload.field && payload.error) {
        setErrors({ [payload.field]: payload.error });
      }

      setSubmitState({
        kind: 'error',
        message:
          payload.error ||
          'Something went wrong while sending your message. Please try again.',
        smtpUnconfigured: payload.code === 'SMTP_NOT_CONFIGURED',
      });
    } catch {
      setSubmitState({
        kind: 'error',
        message:
          'Unable to reach the mail server right now. Please try again shortly.',
      });
    }
  };

  const visibleHeading = 'Get In Touch'.slice(0, state.heading.typedChars);
  const formReady = state.form.surfaceOpacity >= 0.95;

  const mailtoFallbackHref = `mailto:${PLACEHOLDER_EMAIL}?subject=${encodeURIComponent(
    `Portfolio Contact from ${name.trim() || 'Visitor'}`
  )}&body=${encodeURIComponent(
    `${message.trim()}\n\nFrom: ${name.trim()} (${email.trim()})`
  )}`;

  if (arranged) {
    return (
      <section
        id="contact"
        aria-labelledby="contact-heading-arranged"
        className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#F4A261]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '300ms' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#F4A261]/25 bg-[#F4A261]/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#F4A261]" />
            <span className="text-[14px] tracking-[0.1em] text-[#F4A261]">06</span>
            <h2
              id="contact-heading-arranged"
              className="text-[20px] leading-none text-[#F5F0E6]"
            >
              Get In Touch
            </h2>
          </div>
        </div>

        <div className="arranged-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto p-3">
          {/* Compact Clickable Social & Contact Links */}
          <div className="grid grid-cols-3 gap-1.5">
            {CONTACT_CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target={channel.external ? '_blank' : undefined}
                rel={channel.external ? 'noopener noreferrer' : undefined}
                title={channel.value}
                className="group/link flex items-center gap-2 overflow-hidden rounded-xl bg-[#151A24] px-2.5 py-1.5 transition-colors duration-200 hover:bg-[#19202E]"
                style={{ border: `1px solid ${channel.borderActive}` }}
              >
                <ContactLogo id={channel.id} className="h-5 w-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div
                    className="text-[12px] leading-none"
                    style={{ color: channel.accentHex }}
                  >
                    {channel.label}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] leading-tight text-[#C4CAD6] group-hover/link:text-[#F5F0E6]">
                    {channel.value}
                  </div>
                </div>
              </a>
            ))}
          </div>

          {/* Live Compact Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-1 flex-col justify-between gap-2 rounded-xl border border-[#F4A261]/25 bg-[#151A24]/95 p-2.5"
          >
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <input
                  id="contact-name-arranged"
                  name="name"
                  type="text"
                  autoComplete="name"
                  disabled={submitState.kind === 'submitting'}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Your name"
                  aria-label="Name"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full rounded-lg border bg-[#0E131D]/95 px-2.5 py-1.5 text-[14px] text-[#F5F0E6] placeholder-[#687185] focus:border-[#F4A261] focus:outline-none"
                  style={{
                    borderColor: errors.name
                      ? 'rgba(242, 132, 130, 0.85)'
                      : 'rgba(243, 239, 230, 0.14)',
                  }}
                />
                {errors.name && (
                  <p role="alert" className="mt-0.5 text-[11.5px] text-[#F28482]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col">
                <input
                  id="contact-email-arranged"
                  name="email"
                  type="email"
                  autoComplete="email"
                  disabled={submitState.kind === 'submitting'}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@example.com"
                  aria-label="Email"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full rounded-lg border bg-[#0E131D]/95 px-2.5 py-1.5 text-[14px] text-[#F5F0E6] placeholder-[#687185] focus:border-[#F4A261] focus:outline-none"
                  style={{
                    borderColor: errors.email
                      ? 'rgba(242, 132, 130, 0.85)'
                      : 'rgba(243, 239, 230, 0.14)',
                  }}
                />
                {errors.email && (
                  <p role="alert" className="mt-0.5 text-[11.5px] text-[#F28482]">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col">
              <textarea
                id="contact-message-arranged"
                name="message"
                rows={3}
                disabled={submitState.kind === 'submitting'}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) {
                    setErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder="Write your message here..."
                aria-label="Message"
                aria-invalid={Boolean(errors.message)}
                className="min-h-[62px] w-full flex-1 resize-none rounded-lg border bg-[#0E131D]/95 px-2.5 py-1.5 text-[14px] leading-snug text-[#F5F0E6] placeholder-[#687185] focus:border-[#F4A261] focus:outline-none"
                style={{
                  borderColor: errors.message
                    ? 'rgba(242, 132, 130, 0.85)'
                    : 'rgba(243, 239, 230, 0.14)',
                }}
              />
              {errors.message && (
                <p role="alert" className="mt-0.5 text-[11.5px] text-[#F28482]">
                  {errors.message}
                </p>
              )}
            </div>

            {submitState.kind === 'success' && (
              <div
                role="status"
                className="flex items-center gap-1.5 rounded-lg border border-[#7BD88F]/45 bg-[#7BD88F]/10 px-2.5 py-1.5 text-[12.5px] text-[#7BD88F]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{submitState.message}</span>
              </div>
            )}

            {submitState.kind === 'error' && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-[#F28482]/45 bg-[#F28482]/10 px-2.5 py-1.5 text-[12px] text-[#F5C2C0]"
              >
                <span>{submitState.message}</span>
                {submitState.smtpUnconfigured && (
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex items-center gap-1 text-[#F4A261] underline underline-offset-2 hover:text-[#F5F0E6]"
                  >
                    <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Email app</span>
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitState.kind === 'submitting'}
              className="group/btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F4A261]/70 bg-[#F4A261]/15 px-4 py-1.5 text-[15.5px] tracking-[0.03em] text-[#F5F0E6] transition-all duration-200 hover:border-[#F4A261] hover:bg-[#F4A261] hover:text-[#0D1017] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitState.kind === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Mail</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section
      id="contact"
      ref={setSectionRef}
      aria-labelledby="contact-heading"
      className="relative z-10 flex w-full items-center justify-center overflow-hidden scroll-mt-20 py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle dashed section separator revealed during final refinement */}
      {state.sectionRefineProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 px-6 sm:px-10 lg:px-12"
          style={{ opacity: state.sectionRefineProgress }}
        >
          <div className="h-px w-full border-t border-dashed border-[#F4A261]/22" />
        </div>
      )}

      {/* Temporary layout alignment rail shown while Cursor 10 aligns links + form */}
      {state.layoutGuides.visible && state.layoutGuides.opacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
          style={{ opacity: state.layoutGuides.opacity }}
        >
          <div className="absolute top-28 bottom-16 left-[45%] w-px border-l border-dashed border-[#F4A261]/40" />
          {state.layoutGuides.label && (
            <div className="absolute top-32 left-[45%] ml-3 rounded bg-[#F4A261] px-2 py-0.5 text-xs leading-none text-[#0D1017]">
              {state.layoutGuides.label}
            </div>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-6 sm:px-10 lg:px-12">
        {/* Centered "Get In Touch" Heading — Clean, zero curly underlines */}
        <div className="mb-7 flex flex-col items-center text-center sm:mb-8">
          <div ref={setHeadingRef} className="relative inline-block">
            {state.heading.showBox && state.heading.boxProgress > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-lg border border-[#7AA2F7]/75 bg-[#7AA2F7]/[0.05]"
                style={{
                  width: `${state.heading.boxProgress * 100}%`,
                  height: `${state.heading.boxProgress * 100}%`,
                }}
              >
                <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#7AA2F7] bg-[#0E121B]" />
                <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#7AA2F7] bg-[#0E121B]" />
                <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#7AA2F7] bg-[#0E121B]" />
                <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#7AA2F7] bg-[#0E121B]" />
              </div>
            )}

            <h2
              id="contact-heading"
              className="relative text-5xl leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-6xl"
            >
              <span className="invisible select-none" aria-hidden="true">
                Get In Touch
              </span>
              {(state.heading.typedChars > 0 || state.heading.typingActive) && (
                <span className="absolute inset-0 block">
                  <span
                    className={
                      state.heading.styled
                        ? 'text-[#F5F0E6]'
                        : 'text-[#8E96A8]'
                    }
                  >
                    {visibleHeading}
                  </span>
                  {state.heading.typingActive && (
                    <span
                      aria-hidden="true"
                      className="animate-caret ml-0.5 inline-block h-[0.78em] w-[3px] translate-y-[0.06em] bg-[#7AA2F7] align-baseline"
                    />
                  )}
                </span>
              )}
            </h2>
          </div>
        </div>

        {/* Two-Part Contact Layout: Social Links (Left) + Contact Form (Right) */}
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
          {/* Part A: Social and Contact Links (Gmail, LinkedIn, GitHub) */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            {CONTACT_CHANNELS.map((channel, idx) => (
              <ContactChannelCard
                key={channel.id}
                channel={channel}
                build={state.channels[idx]}
                setChannelRef={setChannelRef(idx as 0 | 1 | 2)}
              />
            ))}
          </div>

          {/* Part B: Contact Form (Name, Email, Message, Send Mail) */}
          <div
            ref={setFormRef}
            className="relative flex lg:col-span-7"
            style={{
              transform:
                state.form.offsetX !== 0 || state.form.offsetY !== 0
                  ? `translate3d(${state.form.offsetX}px, ${state.form.offsetY}px, 0)`
                  : undefined,
            }}
          >
            <div
              className="relative flex w-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 sm:p-8"
              style={{
                opacity: state.form.surfaceOpacity > 0 ? 1 : 0,
                backgroundColor:
                  state.form.surfaceOpacity > 0
                    ? `rgba(20, 25, 35, ${(state.form.surfaceOpacity * 0.94).toFixed(3)})`
                    : 'transparent',
                border: `1.5px solid ${
                  state.form.refineProgress > 0.25
                    ? 'rgba(244, 162, 97, 0.34)'
                    : state.form.surfaceOpacity > 0.05
                      ? 'rgba(243, 239, 230, 0.12)'
                      : 'transparent'
                }`,
                boxShadow:
                  state.form.refineProgress > 0.25
                    ? '0 20px 44px -26px rgba(0, 0, 0, 0.85)'
                    : undefined,
              }}
            >
              {/* Subtle top accent shimmer */}
              {state.form.refineProgress > 0.05 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                  style={{
                    opacity: state.form.refineProgress * 0.72,
                    background:
                      'linear-gradient(90deg, #F4A261 0%, rgba(122, 162, 247, 0.45) 55%, transparent 92%)',
                  }}
                />
              )}

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {/* Name & Email Inputs (Constructed by Cursor 8) */}
                <div
                  className="grid grid-cols-1 gap-4 transition-all duration-300 sm:grid-cols-2"
                  style={{
                    opacity: state.form.nameEmailProgress > 0 ? 1 : 0,
                    transform:
                      state.form.nameEmailProgress > 0
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 8px, 0)',
                  }}
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-[18px] tracking-[0.03em] text-[#EDE8DF]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      disabled={!formReady || submitState.kind === 'submitting'}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'contact-name-error' : undefined
                      }
                      className="w-full rounded-xl border bg-[#0E131D]/95 px-4 py-3 text-[19px] text-[#F5F0E6] placeholder-[#687185] transition-colors duration-200 focus:border-[#F4A261] focus:outline-none"
                      style={{
                        borderColor: errors.name
                          ? 'rgba(242, 132, 130, 0.85)'
                          : 'rgba(243, 239, 230, 0.14)',
                      }}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="text-[15.5px] text-[#F28482]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-[18px] tracking-[0.03em] text-[#EDE8DF]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      disabled={!formReady || submitState.kind === 'submitting'}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'contact-email-error' : undefined
                      }
                      className="w-full rounded-xl border bg-[#0E131D]/95 px-4 py-3 text-[19px] text-[#F5F0E6] placeholder-[#687185] transition-colors duration-200 focus:border-[#F4A261] focus:outline-none"
                      style={{
                        borderColor: errors.email
                          ? 'rgba(242, 132, 130, 0.85)'
                          : 'rgba(243, 239, 230, 0.14)',
                      }}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="text-[15.5px] text-[#F28482]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message Textarea (Constructed by Cursor 9) */}
                <div
                  className="flex flex-col gap-1.5 transition-all duration-300"
                  style={{
                    opacity: state.form.messageProgress > 0 ? 1 : 0,
                    transform:
                      state.form.messageProgress > 0
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 8px, 0)',
                  }}
                >
                  <label
                    htmlFor="contact-message"
                    className="text-[18px] tracking-[0.03em] text-[#EDE8DF]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    disabled={!formReady || submitState.kind === 'submitting'}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder="Write your message here..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    className="w-full resize-none rounded-xl border bg-[#0E131D]/95 px-4 py-3 text-[19px] leading-relaxed text-[#F5F0E6] placeholder-[#687185] transition-colors duration-200 focus:border-[#F4A261] focus:outline-none"
                    style={{
                      borderColor: errors.message
                        ? 'rgba(242, 132, 130, 0.85)'
                        : 'rgba(243, 239, 230, 0.14)',
                    }}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="text-[15.5px] text-[#F28482]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Submission Feedback Banner */}
                {submitState.kind === 'success' && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-xl border border-[#7BD88F]/45 bg-[#7BD88F]/10 px-4 py-3 text-[17.5px] text-[#7BD88F]"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{submitState.message}</span>
                  </div>
                )}

                {submitState.kind === 'error' && (
                  <div
                    role="alert"
                    className="flex flex-col gap-2 rounded-xl border border-[#F28482]/45 bg-[#F28482]/10 px-4 py-3 text-[17px] text-[#F5C2C0]"
                  >
                    <span>{submitState.message}</span>
                    {submitState.smtpUnconfigured && (
                      <a
                        href={mailtoFallbackHref}
                        className="inline-flex w-fit items-center gap-1.5 text-[17px] text-[#F4A261] underline decoration-[#F4A261]/50 underline-offset-4 transition-colors hover:text-[#F5F0E6]"
                      >
                        <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Open in your email app instead</span>
                      </a>
                    )}
                  </div>
                )}

                {/* Send Mail Submit Button (Constructed by Cursor 10) */}
                <div
                  className="pt-1 transition-all duration-300"
                  style={{
                    opacity: state.form.buttonProgress > 0 ? 1 : 0,
                    transform:
                      state.form.buttonProgress > 0
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 8px, 0)',
                  }}
                >
                  <button
                    type="submit"
                    disabled={!formReady || submitState.kind === 'submitting'}
                    className="group/btn inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#F4A261]/70 bg-[#F4A261]/15 px-6 py-3.5 text-[21px] tracking-[0.03em] text-[#F5F0E6] transition-all duration-200 hover:border-[#F4A261] hover:bg-[#F4A261] hover:text-[#0D1017] hover:shadow-[0_0_28px_-4px_rgba(244,162,97,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A261] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitState.kind === 'submitting' ? (
                      <>
                        <Loader2
                          className="h-5 w-5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send
                          className="h-5 w-5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          aria-hidden="true"
                        />
                        <span>Send Mail</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Temporary wireframe container drawn by Cursor 8 */}
            {state.form.showFrame && state.form.frameProgress > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-2xl border border-[#7BD88F]/80 bg-[#7BD88F]/[0.04]"
                style={{
                  width: `${state.form.frameProgress * 100}%`,
                  height: `${state.form.frameProgress * 100}%`,
                }}
              >
                <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
                <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
                <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
                <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />

                {state.form.frameProgress < 1 &&
                  state.form.frameDimensions.width > 64 && (
                    <span className="absolute right-3 bottom-2.5 rounded bg-[#7BD88F] px-2 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]">
                      {state.form.frameDimensions.width} ×{' '}
                      {state.form.frameDimensions.height}
                    </span>
                  )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section-Locked 10-Cursor Overlay — Unmounts completely once Contact is built */}
      {!state.allDone && state.cursors.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden select-none"
        >
          {state.cursors.map((cursor) => {
            if (cursor.opacity <= 0.005) return null;
            return (
              <div
                key={cursor.id}
                className="absolute top-0 left-0 will-change-transform"
                style={{
                  transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
                  opacity: cursor.opacity,
                }}
              >
                {cursor.clicking && (
                  <span
                    key={`${cursor.id}-click-${cursor.clickSeq}`}
                    className="animate-click-ring pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-full border"
                    style={{ borderColor: cursor.color }}
                  />
                )}

                <svg
                  width="18"
                  height="20"
                  viewBox="0 0 20 22"
                  fill="none"
                  className="block drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                  style={{
                    transform: cursor.clicking ? 'scale(0.9)' : 'scale(1)',
                    transition: 'transform 100ms ease-out',
                  }}
                >
                  <path
                    d="M2.2 1.8L17.4 10.6L10.3 12.1L7.1 19.2L2.2 1.8Z"
                    fill={cursor.color}
                    stroke="#0D1017"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>

                <div
                  className="ml-3.5 -mt-0.5 inline-flex items-center rounded px-2 py-0.5 text-[13px] leading-none tracking-[0.02em] text-[#0D1017] shadow-md whitespace-nowrap"
                  style={{ backgroundColor: cursor.color }}
                >
                  {cursor.label}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
