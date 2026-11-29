import {
  AboutDescBuildState,
  AboutHeadingBuildState,
  FinalStyleBuildState,
  LayoutBuildState,
  NameBuildState,
  PORTFOLIO_CONTENT,
} from '../types/portfolio';

interface HeroLeftColumnProps {
  nameBuild: NameBuildState;
  aboutHeadingBuild: AboutHeadingBuildState;
  aboutDescBuild: AboutDescBuildState;
  layoutBuild: LayoutBuildState;
  finalStyle: FinalStyleBuildState;
  setNameRef: (el: HTMLDivElement | null) => void;
  setDividerRef: (el: HTMLDivElement | null) => void;
  setHeadingRef: (el: HTMLDivElement | null) => void;
  setDescRef: (el: HTMLDivElement | null) => void;
}

function renderHighlightedDescription(text: string, highlightLevel: number) {
  if (highlightLevel < 0.35) {
    return text;
  }

  const phrases = [
    {
      text: 'software engineer and interface architect',
      accent: 'text-[#F3EFE6]',
    },
    {
      text: 'disciplined systems engineering',
      accent: 'text-[#7BD88F]',
    },
    {
      text: 'refined visual design',
      accent: 'text-[#7AA2F7]',
    },
  ];

  type Segment = { content: string; className?: string };
  let segments: Segment[] = [{ content: text }];

  for (const phrase of phrases) {
    const nextSegments: Segment[] = [];
    for (const seg of segments) {
      if (seg.className) {
        nextSegments.push(seg);
        continue;
      }
      const idx = seg.content.indexOf(phrase.text);
      if (idx === -1) {
        nextSegments.push(seg);
      } else {
        if (idx > 0) {
          nextSegments.push({ content: seg.content.slice(0, idx) });
        }
        nextSegments.push({
          content: seg.content.slice(idx, idx + phrase.text.length),
          className: phrase.accent,
        });
        const after = idx + phrase.text.length;
        if (after < seg.content.length) {
          nextSegments.push({ content: seg.content.slice(after) });
        }
      }
    }
    segments = nextSegments;
  }

  return segments.map((seg, i) =>
    seg.className ? (
      <span key={i} className={`${seg.className} transition-colors duration-500`}>
        {seg.content}
      </span>
    ) : (
      <span key={i}>{seg.content}</span>
    )
  );
}

export function HeroLeftColumn({
  nameBuild,
  aboutHeadingBuild,
  aboutDescBuild,
  layoutBuild,
  finalStyle,
  setNameRef,
  setDividerRef,
  setHeadingRef,
  setDescRef,
}: HeroLeftColumnProps) {
  const fullName = PORTFOLIO_CONTENT.fullName;
  const firstNameLen = PORTFOLIO_CONTENT.firstName.length;
  const visibleName = fullName.slice(0, nameBuild.typedChars);
  const visibleFirst = visibleName.slice(0, firstNameLen);
  const visibleRest = visibleName.slice(firstNameLen);

  const visibleHeading = PORTFOLIO_CONTENT.aboutHeading.slice(
    0,
    aboutHeadingBuild.typedChars
  );
  const visibleDesc = PORTFOLIO_CONTENT.aboutDescription.slice(
    0,
    aboutDescBuild.typedChars
  );

  const nameStyled = nameBuild.typographyProgress > 0.35;
  const headStyled = aboutHeadingBuild.typographyProgress > 0.35;
  const descStyled = aboutDescBuild.typographyProgress > 0.35;
  const polish = finalStyle.accentHighlightProgress;

  return (
    <div
      className="flex w-full flex-col items-center justify-center text-center lg:col-span-7"
      style={{
        transform:
          layoutBuild.leftShiftX !== 0 || layoutBuild.leftShiftY !== 0
            ? `translate3d(${layoutBuild.leftShiftX}px, ${layoutBuild.leftShiftY}px, 0)`
            : undefined,
      }}
    >
      {/* Name Section — Created by Cursor 2, Styled by Cursor 8, Aligned by Cursor 9 */}
      <div ref={setNameRef} className="relative inline-block max-w-full">
        {/* Temporary sage wireframe box drawn by Cursor 2 */}
        {nameBuild.showBox && nameBuild.boxProgress > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 rounded-lg border border-[#7BD88F]/75 bg-[#7BD88F]/[0.05]"
            style={{
              width: `${nameBuild.boxProgress * 100}%`,
              height: `${nameBuild.boxProgress * 100}%`,
            }}
          >
            <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
            <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
            <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#7BD88F] bg-[#0E121B]" />
          </div>
        )}

        {/* Temporary rose typographic baseline guide shown while Cursor 8 styles Name */}
        {nameBuild.showTypeOverlay && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 inset-y-1 border-y border-dashed border-[#F28482]/55"
          >
            <span className="absolute -top-6 left-0 rounded bg-[#F28482] px-1.5 py-0.5 text-xs leading-none text-[#0D1017]">
              Patrick Hand · 84px
            </span>
          </div>
        )}

        <h1
          className={`relative text-6xl leading-[1.04] text-balance transition-all duration-500 sm:text-7xl lg:text-[5.35rem] ${
            nameStyled ? 'tracking-[0.01em]' : 'tracking-normal'
          }`}
        >
          {/* Invisible layout anchor preserving exact final geometry */}
          <span
            className="invisible tracking-[0.01em] select-none"
            aria-hidden="true"
          >
            {fullName}
          </span>

          {/* Progressively typed Name — clean with zero underlines */}
          {(nameBuild.typedChars > 0 || nameBuild.typingActive) && (
            <span className="absolute inset-0 block">
              <span
                className={`transition-colors duration-500 ${
                  nameStyled ? 'text-[#F5F0E6]' : 'text-[#8E96A8]'
                }`}
              >
                {visibleFirst}
              </span>
              {visibleRest && (
                <span
                  className={`transition-colors duration-500 ${
                    nameStyled ? 'text-[#F4A261]' : 'text-[#8E96A8]'
                  }`}
                >
                  {visibleRest}
                </span>
              )}
              {nameBuild.typingActive && (
                <span
                  aria-hidden="true"
                  className="animate-caret ml-0.5 inline-block h-[0.78em] w-[3px] translate-y-[0.06em] bg-[#7BD88F] align-baseline"
                />
              )}
            </span>
          )}
        </h1>
      </div>

      {/* About Me Section — Centered within the left content area */}
      <section
        aria-labelledby="about-me-heading"
        className="mt-6 flex w-full max-w-[54ch] flex-col items-center text-center lg:mt-7"
        style={{
          transform:
            layoutBuild.aboutGapOffset !== 0
              ? `translate3d(0, ${layoutBuild.aboutGapOffset}px, 0)`
              : undefined,
        }}
      >
        {/* Invisible measurement anchor for Cursor 3 without adding decorative lines */}
        <div ref={setDividerRef} className="mb-1 h-px w-16" aria-hidden="true" />

        {/* About Me Heading — Created by Cursor 3, Styled by Cursor 8, zero underline */}
        <div ref={setHeadingRef} className="relative inline-block">
          {aboutHeadingBuild.showBox && aboutHeadingBuild.boxProgress > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -left-2 rounded border border-[#7BD88F]/75 bg-[#7BD88F]/[0.05]"
              style={{
                width: `calc(${aboutHeadingBuild.boxProgress * 100}% + 16px)`,
                height: `calc(${aboutHeadingBuild.boxProgress * 100}% + 8px)`,
              }}
            >
              <span className="absolute -top-1 -left-1 h-1.5 w-1.5 bg-[#7BD88F]" />
              <span className="absolute -right-1 -bottom-1 h-1.5 w-1.5 bg-[#7BD88F]" />
            </div>
          )}

          <h2
            id="about-me-heading"
            className={`relative text-[28px] leading-snug tracking-[0.02em] transition-colors duration-500 sm:text-[32px] ${
              headStyled ? 'text-[#7BD88F]' : 'text-[#8E96A8]'
            }`}
          >
            <span className="invisible select-none" aria-hidden="true">
              {PORTFOLIO_CONTENT.aboutHeading}
            </span>
            {(aboutHeadingBuild.typedChars > 0 || aboutHeadingBuild.typingActive) && (
              <span className="absolute inset-0 block">
                {visibleHeading}
                {aboutHeadingBuild.typingActive && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.82em] w-[2.5px] translate-y-[0.08em] bg-[#7BD88F] align-baseline"
                  />
                )}
              </span>
            )}
          </h2>
        </div>

        {/* About Me Description — Centered, created by Cursor 4, styled by Cursor 8 & 10 */}
        <div
          ref={setDescRef}
          className={`relative mt-3 w-full rounded-2xl transition-all duration-500 ${
            descStyled && polish > 0.25
              ? 'border border-dashed border-[#2F374A] bg-[#141923]/65 px-6 py-5'
              : 'px-2 py-1'
          }`}
        >
          {aboutDescBuild.showBox && aboutDescBuild.boxProgress > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -left-2 rounded-xl border border-[#E9C46A]/70 bg-[#E9C46A]/[0.04]"
              style={{
                width: `calc(${aboutDescBuild.boxProgress * 100}% + 16px)`,
                height: `calc(${aboutDescBuild.boxProgress * 100}% + 16px)`,
              }}
            >
              <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#E9C46A] bg-[#0E121B]" />
              <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#E9C46A] bg-[#0E121B]" />
              <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#E9C46A] bg-[#0E121B]" />
              <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#E9C46A] bg-[#0E121B]" />
            </div>
          )}

          <p
            className={`relative text-center text-[20px] transition-all duration-500 sm:text-[22px] ${
              descStyled
                ? 'leading-[1.7] tracking-[0.015em] text-[#C4CAD6]'
                : 'leading-[1.65] tracking-normal text-[#7E8697]'
            }`}
          >
            <span
              className="invisible leading-[1.7] tracking-[0.015em] select-none"
              aria-hidden="true"
            >
              {PORTFOLIO_CONTENT.aboutDescription}
            </span>
            {(aboutDescBuild.typedChars > 0 || aboutDescBuild.typingActive) && (
              <span className="absolute inset-0 block">
                {renderHighlightedDescription(
                  visibleDesc,
                  Math.max(
                    aboutDescBuild.typographyProgress,
                    finalStyle.accentHighlightProgress
                  )
                )}
                {aboutDescBuild.typingActive && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.88em] w-[2.5px] translate-y-[0.12em] bg-[#E9C46A] align-baseline"
                  />
                )}
              </span>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
