import { ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCodingProfilesBuilder } from '../hooks/useCodingProfilesBuilder';
import {
  CODING_PROFILES,
  CodingProfileRecord,
  CodingProfilesAnchors,
  PERSONAL_STRENGTHS,
  PersonalStrengthRecord,
  ProfileItemBuildState,
  StrengthItemBuildState,
} from '../types/codingProfiles';
import { PlatformLogo } from './PlatformLogos';

interface CodingProfilesSectionProps {
  onSectionEnterView?: () => void;
  arranged?: boolean;
}

function sliceChars(text: string, progress: number): string {
  if (progress <= 0) return '';
  if (progress >= 1) return text;
  const count = Math.min(text.length, Math.max(1, Math.ceil(progress * text.length)));
  return text.slice(0, count);
}

interface CodingProfileRowProps {
  profile: CodingProfileRecord;
  build: ProfileItemBuildState;
  setRowRef: (el: HTMLDivElement | null) => void;
}

function CodingProfileRow({
  profile,
  build,
  setRowRef,
}: CodingProfileRowProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    titleProgress,
    titleTyping,
    logoProgress,
    linkProgress,
    refineProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const refined = refineProgress > 0.25;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;

  const visibleName = sliceChars(profile.name, titleProgress);
  const visibleUrl = sliceChars(profile.displayUrl, linkProgress);

  const borderColor = interactiveHover
    ? profile.borderHover
    : refined
      ? profile.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.12)'
        : 'transparent';

  const boxShadow = interactiveHover
    ? profile.glowHover
    : refined
      ? '0 18px 40px -26px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setRowRef}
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
      {/* Sleek Horizontal Platform Strip — Distinct from Education & Projects Cards */}
      <div
        className="relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl px-5 py-5 transition-all duration-300 sm:gap-6 sm:px-7 sm:py-6"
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
        {/* Left Brand Accent Rail */}
        {refineProgress > 0.05 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[4px]"
            style={{
              backgroundColor: profile.accentHex,
              opacity: interactiveHover ? 1 : refineProgress * 0.8,
            }}
          />
        )}

        {/* Left Cluster: Prominent Official Brand Logo + Platform Name */}
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div
            className="flex h-15 w-15 shrink-0 items-center justify-center rounded-xl transition-all duration-300 sm:h-16 sm:w-16"
            style={{
              backgroundColor:
                logoProgress > 0.1 ? 'rgba(13, 17, 26, 0.92)' : 'transparent',
              border: `1px solid ${
                logoProgress > 0.1 ? `${profile.accentHex}38` : 'transparent'
              }`,
              opacity: logoProgress > 0 ? 1 : 0,
              transform: logoProgress > 0 ? 'scale(1)' : 'scale(0.84)',
            }}
          >
            <PlatformLogo id={profile.id} className="h-10 w-10 sm:h-11 sm:w-11" />
          </div>

          <div className="min-w-0 flex flex-col">
            <div className="flex items-center gap-2.5">
              <span
                className="text-[15px] leading-none tracking-[0.12em] tabular-nums transition-opacity duration-300"
                style={{
                  color: profile.accentHex,
                  opacity: titleProgress > 0 ? 0.95 : 0,
                }}
              >
                {profile.indexLabel}
              </span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full transition-opacity duration-300"
                style={{
                  backgroundColor: profile.accentHex,
                  opacity: titleProgress > 0 ? 0.7 : 0,
                }}
              />
              <span
                className="truncate text-[15px] tracking-[0.02em] text-[#8E96A8] transition-opacity duration-300"
                style={{ opacity: linkProgress > 0 ? 1 : 0 }}
              >
                {visibleUrl || profile.displayUrl}
              </span>
            </div>

            <h3 className="relative mt-1 text-[28px] leading-[1.15] tracking-[0.015em] text-[#F5F0E6] sm:text-[32px]">
              <span className="invisible select-none" aria-hidden="true">
                {profile.name}
              </span>
              {visibleName && (
                <span className="absolute inset-0 block whitespace-nowrap">
                  {visibleName}
                  {titleTyping && (
                    <span
                      aria-hidden="true"
                      className="animate-caret ml-0.5 inline-block h-[0.78em] w-[2.5px] translate-y-[0.06em] align-baseline"
                      style={{ backgroundColor: profile.accentHex }}
                    />
                  )}
                </span>
              )}
            </h3>
          </div>
        </div>

        {/* Right Action: Clickable External Profile Link */}
        <a
          href={profile.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={linkProgress >= 1 ? 0 : -1}
          className="group/link inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-[18px] leading-none tracking-[0.02em] transition-all duration-200 hover:text-[#F5F0E6] focus-visible:outline-none focus-visible:ring-1 sm:px-5 sm:text-[19px]"
          style={{
            opacity: linkProgress > 0 ? 1 : 0,
            color: profile.accentHex,
            backgroundColor: profile.tintBg,
            border: `1px solid ${profile.borderActive}`,
          }}
        >
          <span>View Profile</span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </div>

      {/* Temporary wireframe container drawn by the profile's creator cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: `${profile.accentHex}CC`,
            backgroundColor: `${profile.accentHex}0A`,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: profile.accentHex }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: profile.accentHex }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: profile.accentHex }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: profile.accentHex }}
          />

          {frameProgress < 1 && frameDimensions.width > 64 && (
            <span
              className="absolute right-3 bottom-2 rounded px-1.5 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: profile.accentHex }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

interface StrengthItemProps {
  strength: PersonalStrengthRecord;
  build: StrengthItemBuildState;
  setStrengthRef: (el: HTMLDivElement | null) => void;
}

function StrengthItem({
  strength,
  build,
  setStrengthRef,
}: StrengthItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    imageProgress,
    titleProgress,
    titleTyping,
    refineProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const refined = refineProgress > 0.25;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;
  const visibleTitle = sliceChars(strength.title, titleProgress);

  const borderColor = interactiveHover
    ? strength.borderHover
    : refined
      ? strength.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.10)'
        : 'transparent';

  const boxShadow = interactiveHover
    ? strength.glowHover
    : refined
      ? '0 16px 36px -24px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setStrengthRef}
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
      {/* Seamless #151A24 Studio Card Matching the Generated Illustration Background */}
      <div
        className="relative flex w-full items-center gap-4 overflow-hidden rounded-2xl px-4 py-4 transition-all duration-300 sm:px-5"
        style={{
          opacity: surfaceOpacity > 0 ? 1 : 0,
          backgroundColor:
            surfaceOpacity > 0
              ? `rgba(21, 26, 36, ${(surfaceOpacity * 0.98).toFixed(3)})`
              : 'transparent',
          border: `1.5px solid ${borderColor}`,
          boxShadow,
          transform: interactiveHover ? 'translate3d(0, -3px, 0)' : undefined,
        }}
      >
        {/* Accompanying Visual Illustration */}
        <div
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#151A24] transition-all duration-400"
          style={{
            opacity: imageProgress,
            transform: imageProgress > 0 ? 'scale(1)' : 'scale(0.86)',
          }}
        >
          <img
            src={strength.imageUrl}
            alt={strength.imageAlt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {/* Soft radial vignette to blend edges invisibly into #151A24 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, transparent 58%, #151A24 100%)',
            }}
          />
        </div>

        {/* Strength Phrase */}
        <div className="min-w-0 flex-1">
          <span
            aria-hidden="true"
            className="mb-1.5 block h-[2px] w-7 rounded-full transition-opacity duration-300"
            style={{
              backgroundColor: strength.accentHex,
              opacity: titleProgress > 0 ? 0.85 : 0,
            }}
          />
          <p className="relative text-[22px] leading-snug tracking-[0.02em] text-[#F5F0E6] sm:text-[23px]">
            <span className="invisible select-none" aria-hidden="true">
              {strength.title}
            </span>
            {visibleTitle && (
              <span className="absolute inset-0 block">
                {visibleTitle}
                {titleTyping && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.78em] w-[2px] translate-y-[0.08em] align-baseline"
                    style={{ backgroundColor: strength.accentHex }}
                  />
                )}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Temporary wireframe container drawn by the strength's creator cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: `${strength.accentHex}CC`,
            backgroundColor: `${strength.accentHex}0A`,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: strength.accentHex }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: strength.accentHex }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: strength.accentHex }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: strength.accentHex }}
          />

          {frameProgress < 1 && frameDimensions.width > 64 && (
            <span
              className="absolute right-2.5 bottom-2 rounded px-1.5 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: strength.accentHex }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function CodingProfilesSection({
  onSectionEnterView,
  arranged = false,
}: CodingProfilesSectionProps) {
  const anchorsRef = useRef<CodingProfilesAnchors>({
    section: null,
    heading: null,
    profiles: [null, null, null],
    strengths: [null, null, null],
  });

  const { state, triggerBuild } = useCodingProfilesBuilder(anchorsRef);

  const setSectionRef = useCallback((el: HTMLElement | null) => {
    anchorsRef.current.section = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.heading = el;
  }, []);

  const setProfileRef = useCallback(
    (index: 0 | 1 | 2) => (el: HTMLDivElement | null) => {
      anchorsRef.current.profiles[index] = el;
    },
    []
  );

  const setStrengthRef = useCallback(
    (index: 0 | 1 | 2) => (el: HTMLDivElement | null) => {
      anchorsRef.current.strengths[index] = el;
    },
    []
  );

  // Trigger the 10-cursor construction once when Coding Profiles enters view
  useEffect(() => {
    if (arranged) return;
    const el = anchorsRef.current.section;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.24) {
            triggerBuild();
            onSectionEnterView?.();
          }
        }
      },
      { threshold: [0.24, 0.45] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [arranged, triggerBuild, onSectionEnterView]);

  if (arranged) {
    return (
      <section
        id="coding-profiles"
        aria-labelledby="coding-profiles-heading-arranged"
        className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#FFA116]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '240ms' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#FFA116]/25 bg-[#FFA116]/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#FFA116]" />
            <span className="text-[14px] tracking-[0.1em] text-[#FFA116]">05</span>
            <h2
              id="coding-profiles-heading-arranged"
              className="text-[20px] leading-none text-[#F5F0E6]"
            >
              Coding Profiles
            </h2>
          </div>
        </div>

        {/* Preserved 70:30 Split inside Arranged Panel */}
        <div className="arranged-scroll grid flex-1 grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-[7fr_3fr]">
          {/* Left 70%: LeetCode, Codeforces, CodeChef */}
          <div className="flex flex-col justify-between gap-2">
            {CODING_PROFILES.map((profile) => (
              <a
                key={profile.id}
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/row relative flex flex-1 items-center justify-between gap-2.5 overflow-hidden rounded-xl bg-[#151A24] px-3 py-2 transition-colors duration-200 hover:bg-[#19202E]"
                style={{ border: `1px solid ${profile.borderActive}` }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
                  style={{ backgroundColor: profile.accentHex }}
                />

                <div className="flex min-w-0 items-center gap-2.5 pl-1">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0D111A]"
                    style={{ border: `1px solid ${profile.accentHex}38` }}
                  >
                    <PlatformLogo id={profile.id} className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-[16px] leading-tight text-[#F5F0E6]">
                      {profile.name}
                    </h3>
                    <p className="truncate text-[11.5px] leading-tight text-[#8E96A8]">
                      {profile.displayUrl}
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5"
                  style={{ color: profile.accentHex }}
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>

          {/* Right 30%: Problem Solving, Design Thinking, Critical Thinking */}
          <div className="flex flex-col justify-between gap-2">
            {PERSONAL_STRENGTHS.map((strength) => (
              <div
                key={strength.id}
                className="flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl bg-[#151A24] px-2 py-1.5 text-center"
                style={{ border: `1px solid ${strength.borderActive}` }}
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#151A24]">
                  <img
                    src={strength.imageUrl}
                    alt={strength.imageAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at center, transparent 55%, #151A24 100%)',
                    }}
                  />
                </div>
                <span className="text-[12px] leading-tight text-[#F5F0E6]">
                  {strength.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const visibleHeading = 'Coding Profiles'.slice(0, state.heading.typedChars);

  return (
    <section
      id="coding-profiles"
      ref={setSectionRef}
      aria-labelledby="coding-profiles-heading"
      className="relative z-10 flex w-full items-center justify-center overflow-hidden scroll-mt-20 py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle dashed section separator revealed during final refinement */}
      {state.sectionRefineProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 px-6 sm:px-10 lg:px-12"
          style={{ opacity: state.sectionRefineProgress }}
        >
          <div className="h-px w-full border-t border-dashed border-[#FFA116]/20" />
        </div>
      )}

      {/* Temporary 70:30 split alignment guide shown while Cursor 10 aligns both sides */}
      {state.layoutGuides.visible && state.layoutGuides.opacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
          style={{ opacity: state.layoutGuides.opacity }}
        >
          <div
            className="absolute top-28 bottom-16 w-px border-l border-dashed border-[#F28482]/45"
            style={{ left: `${state.layoutGuides.splitX}px` }}
          />
          {state.layoutGuides.label && (
            <div
              className="absolute top-32 ml-3 rounded bg-[#F28482] px-2 py-0.5 text-xs leading-none text-[#0D1017]"
              style={{ left: `${state.layoutGuides.splitX}px` }}
            >
              {state.layoutGuides.label}
            </div>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-6 sm:px-10 lg:px-12">
        {/* Centered "Coding Profiles" Heading — Clean, zero curly underlines */}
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
              id="coding-profiles-heading"
              className="relative text-5xl leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-6xl"
            >
              <span className="invisible select-none" aria-hidden="true">
                Coding Profiles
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

        {/* Exact 70% Left / 30% Right Split Layout */}
        <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-[7fr_3fr] lg:items-stretch lg:gap-6">
          {/* LEFT SIDE – 70%: Three Vertical Coding Platform Profiles */}
          <div className="flex flex-col justify-between gap-4">
            {CODING_PROFILES.map((profile, idx) => (
              <CodingProfileRow
                key={profile.id}
                profile={profile}
                build={state.profiles[idx]}
                setRowRef={setProfileRef(idx as 0 | 1 | 2)}
              />
            ))}
          </div>

          {/* RIGHT SIDE – 30%: Three Personal Strengths with Visual Illustrations */}
          <div className="flex flex-col justify-between gap-4">
            {PERSONAL_STRENGTHS.map((strength, idx) => (
              <StrengthItem
                key={strength.id}
                strength={strength}
                build={state.strengths[idx]}
                setStrengthRef={setStrengthRef(idx as 0 | 1 | 2)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Section-Locked 10-Cursor Overlay — Unmounts completely once Coding Profiles is built */}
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
