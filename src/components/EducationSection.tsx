import { useCallback, useEffect, useRef, useState } from 'react';
import { useEducationBuilder } from '../hooks/useEducationBuilder';
import {
  EDUCATION_RECORDS,
  EducationAnchors,
  EducationCardBuildState,
  EducationRecord,
} from '../types/education';

interface EducationSectionProps {
  onSectionEnterView?: () => void;
  arranged?: boolean;
}

interface CardVisualIdentity {
  fileTab: string;
  glyph: string;
  accentHex: string;
  tintBg: string;
  borderActive: string;
  borderHover: string;
  glowHover: string;
  wireColor: string;
  caretColor: string;
  imageUrl: string;
  imageAlt: string;
}

const CARD_IDENTITIES: Record<EducationRecord['id'], CardVisualIdentity> = {
  sslc: {
    fileTab: '01_sslc.edu',
    glyph: '{ }',
    accentHex: '#7BD88F',
    tintBg: 'rgba(123, 216, 143, 0.09)',
    borderActive: 'rgba(123, 216, 143, 0.36)',
    borderHover: 'rgba(123, 216, 143, 0.72)',
    glowHover:
      '0 0 28px -4px rgba(123, 216, 143, 0.32), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireColor: '#7BD88F',
    caretColor: '#7BD88F',
    imageUrl: '/src/assets/images/edu_sslc_school_1795920379118.jpg',
    imageAlt: 'School notebook and pen emblem for SSLC',
  },
  hsc: {
    fileTab: '02_hsc.edu',
    glyph: '</>',
    accentHex: '#F4A261',
    tintBg: 'rgba(244, 162, 97, 0.1)',
    borderActive: 'rgba(244, 162, 97, 0.38)',
    borderHover: 'rgba(244, 162, 97, 0.74)',
    glowHover:
      '0 0 28px -4px rgba(244, 162, 97, 0.34), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireColor: '#F28482',
    caretColor: '#E9C46A',
    imageUrl: '/src/assets/images/edu_hsc_school_1795920380543.jpg',
    imageAlt: 'Stacked academic textbooks emblem for HSC',
  },
  btech: {
    fileTab: '03_btech.edu',
    glyph: '=>',
    accentHex: '#7AA2F7',
    tintBg: 'rgba(122, 162, 247, 0.1)',
    borderActive: 'rgba(122, 162, 247, 0.4)',
    borderHover: 'rgba(122, 162, 247, 0.76)',
    glowHover:
      '0 0 28px -4px rgba(122, 162, 247, 0.34), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireColor: '#BB9AF7',
    caretColor: '#7AA2F7',
    imageUrl: '/src/assets/images/edu_college_cap_1795920378123.jpg',
    imageAlt: 'Graduation cap emblem for B.Tech college degree',
  },
};

function sliceProgressive(
  text: string,
  progress: number,
  start: number,
  end: number
): { text: string; active: boolean } {
  if (progress <= start) return { text: '', active: false };
  if (progress >= end) return { text, active: false };
  const local = (progress - start) / (end - start);
  const chars = Math.min(text.length, Math.max(1, Math.ceil(local * text.length)));
  return { text: text.slice(0, chars), active: true };
}

interface EducationCardProps {
  record: EducationRecord;
  build: EducationCardBuildState;
  setCardRef: (el: HTMLDivElement | null) => void;
}

function EducationCard({ record, build, setCardRef }: EducationCardProps) {
  const theme = CARD_IDENTITIES[record.id];
  const [isHovered, setIsHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    infoProgress,
    typingActive,
    typographyProgress,
    refineProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const styled = typographyProgress > 0.35;
  const refined = refineProgress > 0.25;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;

  const hasSpec = Boolean(record.specialization);
  const tabSlice = sliceProgressive(theme.fileTab, infoProgress, 0.0, 0.14);
  const qualSlice = sliceProgressive(record.qualification, infoProgress, 0.08, 0.28);
  const instLabelSlice = sliceProgressive(
    record.institutionLabel,
    infoProgress,
    0.26,
    0.38
  );
  const instNameSlice = sliceProgressive(
    record.institutionName,
    infoProgress,
    0.34,
    hasSpec ? 0.56 : 0.64
  );
  const specLabelSlice = hasSpec
    ? sliceProgressive('Specialization', infoProgress, 0.54, 0.66)
    : { text: '', active: false };
  const specValSlice =
    hasSpec && record.specialization
      ? sliceProgressive(record.specialization, infoProgress, 0.62, 0.8)
      : { text: '', active: false };
  const yearStart = hasSpec ? 0.78 : 0.64;
  const yearSlice = sliceProgressive(
    record.yearOfCompletion,
    infoProgress,
    yearStart,
    yearStart + 0.11
  );
  const pctSlice = sliceProgressive(
    record.percentage,
    infoProgress,
    yearStart + 0.1,
    1.0
  );

  const cardBorder = interactiveHover
    ? theme.borderHover
    : refined
      ? theme.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.12)'
        : 'transparent';

  const cardShadow = interactiveHover
    ? theme.glowHover
    : refined
      ? '0 22px 48px -26px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setCardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative h-full w-full"
      style={{
        transform:
          offsetX !== 0 || offsetY !== 0
            ? `translate3d(${offsetX}px, ${offsetY}px, 0)`
            : undefined,
      }}
    >
      {/* Offset Layered Backing Card — subtly brightens on hover */}
      {refineProgress > 0.04 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-dashed transition-all duration-300"
          style={{
            opacity: interactiveHover ? 1 : refineProgress,
            borderColor: interactiveHover
              ? `${theme.accentHex}99`
              : `${theme.accentHex}55`,
            backgroundColor: theme.tintBg,
            transform: `translate3d(${(refineProgress * (interactiveHover ? 12 : 10)).toFixed(1)}px, ${(refineProgress * (interactiveHover ? 12 : 10)).toFixed(1)}px, 0)`,
          }}
        />
      )}

      {/* Individual Developer-Inspired Education Card */}
      <article
        className="relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden rounded-2xl transition-all duration-300"
        style={{
          opacity: surfaceOpacity > 0 ? 1 : 0,
          backgroundColor:
            surfaceOpacity > 0
              ? `rgba(21, 26, 36, ${Math.min(1, surfaceOpacity * 0.99).toFixed(3)})`
              : 'transparent',
          border: `1.5px solid ${cardBorder}`,
          boxShadow: cardShadow,
          transform: interactiveHover ? 'translate3d(0, -4px, 0)' : undefined,
        }}
      >
        {/* Top Developer File-Tab Strip */}
        <div
          className="flex items-center justify-between border-b px-5 py-3 transition-colors duration-300"
          style={{
            borderColor:
              surfaceOpacity > 0.1
                ? refined
                  ? `${theme.accentHex}2A`
                  : 'rgba(255, 255, 255, 0.07)'
                : 'transparent',
            backgroundColor:
              refined ? theme.tintBg : 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full transition-opacity duration-300"
              style={{
                backgroundColor: theme.accentHex,
                opacity: surfaceOpacity,
              }}
            />
            <span
              className={`text-[15px] tracking-[0.03em] transition-colors duration-500 ${
                styled ? 'text-[#C4CAD6]' : 'text-[#6B7280]'
              }`}
            >
              {tabSlice.text || (
                <span className="invisible">{theme.fileTab}</span>
              )}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="text-lg tracking-wider transition-all duration-500"
            style={{
              color: styled ? theme.accentHex : '#6B7280',
              opacity: surfaceOpacity,
            }}
          >
            {theme.glyph}
          </span>
        </div>

        {/* Main Card Body */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <div>
            {/* Qualification Title + Seamless Background-Matched Emblem Image */}
            <div className="flex items-center justify-between gap-3">
              <h3
                className={`relative text-[40px] leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-[44px] ${
                  styled ? 'text-[#F5F0E6]' : 'text-[#8E96A8]'
                }`}
              >
                <span className="invisible select-none" aria-hidden="true">
                  {record.qualification}
                </span>
                {qualSlice.text && (
                  <span className="absolute inset-0 block">
                    {qualSlice.text}
                    {typingActive && qualSlice.active && (
                      <span
                        aria-hidden="true"
                        className="animate-caret ml-0.5 inline-block h-[0.78em] w-[3px] translate-y-[0.06em] align-baseline"
                        style={{ backgroundColor: theme.caretColor }}
                      />
                    )}
                  </span>
                )}
              </h3>

              {/* Seamless Card-Matched Illustration (matches #151A24 card bg) */}
              <div
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#151A24] transition-all duration-500 sm:h-[88px] sm:w-[88px]"
                style={{
                  opacity: Math.max(0, Math.min(1, (infoProgress - 0.08) * 3.5)),
                  transform: interactiveHover ? 'scale(1.06)' : 'scale(1)',
                }}
              >
                {!imgFailed ? (
                  <img
                    src={theme.imageUrl}
                    alt={theme.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-contain"
                    style={{
                      maskImage:
                        'radial-gradient(circle, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 98%)',
                      WebkitMaskImage:
                        'radial-gradient(circle, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 98%)',
                    }}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center rounded-xl border border-dashed text-xl"
                    style={{
                      borderColor: `${theme.accentHex}45`,
                      color: theme.accentHex,
                    }}
                  >
                    {theme.glyph}
                  </div>
                )}
              </div>
            </div>

            {/* Structured Academic Details */}
            <div className="mt-5 space-y-4">
              <div>
                <div
                  className={`text-[15px] tracking-[0.04em] transition-colors duration-500 ${
                    styled ? 'text-[#8E96A8]' : 'text-[#5C6475]'
                  }`}
                >
                  {instLabelSlice.text || (
                    <span className="invisible">{record.institutionLabel}</span>
                  )}
                </div>
                <p
                  className={`relative mt-0.5 text-[21px] leading-snug transition-colors duration-500 sm:text-[22px] ${
                    styled ? 'text-[#EDE8DF]' : 'text-[#7E8697]'
                  }`}
                >
                  <span className="invisible select-none" aria-hidden="true">
                    {record.institutionName}
                  </span>
                  {instNameSlice.text && (
                    <span className="absolute inset-0 block">
                      {instNameSlice.text}
                      {typingActive && instNameSlice.active && (
                        <span
                          aria-hidden="true"
                          className="animate-caret ml-0.5 inline-block h-[0.84em] w-[2.5px] translate-y-[0.08em] align-baseline"
                          style={{ backgroundColor: theme.caretColor }}
                        />
                      )}
                    </span>
                  )}
                </p>
              </div>

              {/* Specialization Field (B.Tech — Information Technology) */}
              {record.specialization && (
                <div
                  className="rounded-xl border border-dashed px-3.5 py-2.5 transition-all duration-500"
                  style={{
                    borderColor:
                      styled && infoProgress > 0.56
                        ? `${theme.accentHex}45`
                        : 'transparent',
                    backgroundColor:
                      styled && infoProgress > 0.56
                        ? `${theme.accentHex}10`
                        : 'transparent',
                  }}
                >
                  <div
                    className={`text-[14px] tracking-[0.04em] transition-colors duration-500 ${
                      styled ? 'text-[#8E96A8]' : 'text-[#5C6475]'
                    }`}
                  >
                    {specLabelSlice.text || (
                      <span className="invisible">Specialization</span>
                    )}
                  </div>
                  <p
                    className="relative mt-0.5 text-[20px] leading-snug transition-colors duration-500 sm:text-[21px]"
                    style={{ color: styled ? theme.accentHex : '#7E8697' }}
                  >
                    <span className="invisible select-none" aria-hidden="true">
                      {record.specialization}
                    </span>
                    {specValSlice.text && (
                      <span className="absolute inset-0 block">
                        {specValSlice.text}
                        {typingActive && specValSlice.active && (
                          <span
                            aria-hidden="true"
                            className="animate-caret ml-0.5 inline-block h-[0.84em] w-[2.5px] translate-y-[0.08em] align-baseline"
                            style={{ backgroundColor: theme.caretColor }}
                          />
                        )}
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Aligned Bottom Metric Dock — Year of Completion & Percentage */}
          <div
            className="mt-7 grid grid-cols-2 gap-4 rounded-xl border border-dashed px-4 py-3.5 transition-all duration-500"
            style={{
              backgroundColor:
                surfaceOpacity > 0.2
                  ? 'rgba(13, 16, 23, 0.82)'
                  : 'transparent',
              borderColor:
                surfaceOpacity > 0.2
                  ? refined
                    ? `${theme.accentHex}30`
                    : 'rgba(243, 239, 230, 0.08)'
                  : 'transparent',
            }}
          >
            <div>
              <div
                className={`text-[14px] tracking-[0.04em] transition-colors duration-500 ${
                  styled ? 'text-[#8E96A8]' : 'text-[#5C6475]'
                }`}
              >
                {yearSlice.text ? (
                  'Year of Completion'
                ) : (
                  <span className="invisible">Year of Completion</span>
                )}
              </div>
              <div
                className={`mt-0.5 text-[23px] leading-tight tabular-nums transition-colors duration-500 ${
                  styled ? 'text-[#F5F0E6]' : 'text-[#7E8697]'
                }`}
              >
                {yearSlice.text || (
                  <span className="invisible">{record.yearOfCompletion}</span>
                )}
                {typingActive && yearSlice.active && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.84em] w-[2.5px] translate-y-[0.08em] align-baseline"
                    style={{ backgroundColor: theme.caretColor }}
                  />
                )}
              </div>
            </div>

            <div className="border-l border-dashed border-white/[0.08] pl-4">
              <div
                className={`text-[14px] tracking-[0.04em] transition-colors duration-500 ${
                  styled ? 'text-[#8E96A8]' : 'text-[#5C6475]'
                }`}
              >
                {pctSlice.text ? (
                  'Percentage'
                ) : (
                  <span className="invisible">Percentage</span>
                )}
              </div>
              <div
                className="mt-0.5 text-[23px] leading-tight tabular-nums transition-colors duration-500"
                style={{ color: styled ? theme.accentHex : '#7E8697' }}
              >
                {pctSlice.text || (
                  <span className="invisible">{record.percentage}</span>
                )}
                {typingActive && pctSlice.active && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.84em] w-[2.5px] translate-y-[0.08em] align-baseline"
                    style={{ backgroundColor: theme.caretColor }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Temporary wireframe container drawn diagonally by the card's dedicated cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: `${theme.wireColor}CC`,
            backgroundColor: `${theme.wireColor}0D`,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.wireColor }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.wireColor }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.wireColor }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.wireColor }}
          />

          {frameProgress < 1 && frameDimensions.width > 48 && (
            <span
              className="absolute right-2.5 bottom-2.5 rounded px-2 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: theme.wireColor }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function EducationSection({
  onSectionEnterView,
  arranged = false,
}: EducationSectionProps) {
  const anchorsRef = useRef<EducationAnchors>({
    section: null,
    divider: null,
    heading: null,
    cards: [null, null, null],
  });

  const { state, triggerBuild } = useEducationBuilder(anchorsRef);

  const setSectionRef = useCallback((el: HTMLElement | null) => {
    anchorsRef.current.section = el;
  }, []);

  const setDividerRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.divider = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.heading = el;
  }, []);

  const setCardRef = useCallback(
    (index: 0 | 1 | 2) => (el: HTMLDivElement | null) => {
      anchorsRef.current.cards[index] = el;
    },
    []
  );

  // Trigger the 10-cursor construction once when the Education section enters view
  useEffect(() => {
    if (arranged) return;
    const el = anchorsRef.current.section;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            triggerBuild();
            onSectionEnterView?.();
          }
        }
      },
      { threshold: [0.3, 0.5] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [arranged, triggerBuild, onSectionEnterView]);

  if (arranged) {
    return (
      <section
        id="education"
        aria-labelledby="education-heading-arranged"
        className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#7BD88F]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '60ms' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#7BD88F]/25 bg-[#7BD88F]/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#7BD88F]" />
            <span className="text-[14px] tracking-[0.1em] text-[#7BD88F]">02</span>
            <h2
              id="education-heading-arranged"
              className="text-[20px] leading-none text-[#F5F0E6]"
            >
              Education
            </h2>
          </div>
        </div>

        <div className="arranged-scroll flex flex-1 flex-col gap-2 overflow-y-auto p-3">
          {EDUCATION_RECORDS.map((record) => {
            const theme = CARD_IDENTITIES[record.id];
            return (
              <article
                key={record.id}
                className="flex items-center gap-3 overflow-hidden rounded-xl bg-[#151A24] px-3 py-2 transition-colors duration-200"
                style={{ border: `1px solid ${theme.borderActive}` }}
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#151A24]">
                  <img
                    src={theme.imageUrl}
                    alt={theme.imageAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at center, transparent 58%, #151A24 100%)',
                    }}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[12px] tracking-[0.04em]"
                      style={{ color: theme.accentHex }}
                    >
                      {theme.fileTab}
                    </span>
                    <span className="shrink-0 text-[12px] text-[#9AA3B5]">
                      {record.yearOfCompletion} ·{' '}
                      <span style={{ color: theme.accentHex }}>
                        {record.percentage}
                      </span>
                    </span>
                  </div>
                  <h3 className="truncate text-[14.5px] leading-snug text-[#F5F0E6]">
                    {record.qualification}
                  </h3>
                  <p className="truncate text-[12.5px] leading-tight text-[#C4CAD6]">
                    {record.institutionName}
                    {record.specialization ? ` · ${record.specialization}` : ''}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const headStyled = state.heading.typographyProgress > 0.35;
  const visibleHeading = 'Education'.slice(0, state.heading.typedChars);

  return (
    <section
      id="education"
      ref={setSectionRef}
      aria-labelledby="education-heading"
      className="relative z-10 flex w-full items-center justify-center overflow-hidden scroll-mt-20 py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle dashed section separator that fades in during final refinement */}
      {state.sectionRefineProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 px-6 sm:px-10 lg:px-12"
          style={{ opacity: state.sectionRefineProgress }}
        >
          <div className="h-px w-full border-t border-dashed border-[#F4A261]/20" />
        </div>
      )}

      {/* Temporary horizontal row alignment guides drawn by Cursor 8 (Card Layout) */}
      {state.layoutGuides.visible && state.layoutGuides.opacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
          style={{ opacity: state.layoutGuides.opacity }}
        >
          <div className="absolute right-8 left-8 top-[24%] h-px border-t border-dashed border-[#A3E635]/40" />
          {state.layoutGuides.label && (
            <div className="absolute top-[24%] right-12 -mt-6 rounded bg-[#A3E635] px-2 py-0.5 text-xs leading-none text-[#0D1017]">
              {state.layoutGuides.label}
            </div>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center px-6 sm:px-10 lg:px-12">
        {/* Centered Education Heading — Clean, without decorative underlines */}
        <div className="mb-7 flex flex-col items-center text-center sm:mb-8">
          <div ref={setDividerRef} className="mb-1 h-px w-16" aria-hidden="true" />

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

            {state.heading.showTypeGuide && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2 inset-y-1 border-y border-dashed border-[#F28482]/55"
              >
                <span className="absolute -top-6 left-0 rounded bg-[#F28482] px-1.5 py-0.5 text-xs leading-none text-[#0D1017]">
                  Patrick Hand · 60px
                </span>
              </div>
            )}

            <h2
              id="education-heading"
              className="relative text-5xl leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-6xl"
            >
              <span className="invisible select-none" aria-hidden="true">
                Education
              </span>
              {(state.heading.typedChars > 0 || state.heading.typingActive) && (
                <span className="absolute inset-0 block">
                  <span
                    className={
                      headStyled ? 'text-[#F5F0E6]' : 'text-[#8E96A8]'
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

        {/* Three Horizontal Developer-Inspired Education Cards — SSLC, HSC, B.Tech */}
        <div className="grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:gap-7">
          {EDUCATION_RECORDS.map((record, idx) => (
            <EducationCard
              key={record.id}
              record={record}
              build={state.cards[idx]}
              setCardRef={setCardRef(idx as 0 | 1 | 2)}
            />
          ))}
        </div>
      </div>

      {/* Section-Locked 10-Cursor Overlay — Unmounts completely once Education is built */}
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
