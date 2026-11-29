import { useCallback, useEffect, useRef, useState } from 'react';
import { useSkillsBuilder } from '../hooks/useSkillsBuilder';
import {
  SKILL_CATEGORIES,
  SkillCategory,
  SkillCategoryBuildState,
  SkillsAnchors,
  SkillTechnology,
} from '../types/skills';
import { TechLogo } from './TechLogos';

interface SkillsSectionProps {
  onSectionEnterView?: () => void;
  arranged?: boolean;
}

function sliceChars(text: string, progress: number): string {
  if (progress <= 0) return '';
  if (progress >= 1) return text;
  const count = Math.min(text.length, Math.max(1, Math.ceil(progress * text.length)));
  return text.slice(0, count);
}

interface TechTileProps {
  tech: SkillTechnology;
  logoVisible: boolean;
  labelVisible: boolean;
  interactive: boolean;
}

function TechTile({
  tech,
  logoVisible,
  labelVisible,
  interactive,
}: TechTileProps) {
  const [hovered, setHovered] = useState(false);
  const activeHover = hovered && interactive;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex flex-col items-center justify-center rounded-xl px-3 py-4 text-center transition-all duration-300"
      style={{
        backgroundColor: activeHover
          ? `${tech.brandHex}14`
          : logoVisible
            ? 'rgba(13, 17, 26, 0.78)'
            : 'transparent',
        border: `1px solid ${
          activeHover
            ? `${tech.brandHex}7A`
            : logoVisible
              ? 'rgba(243, 239, 230, 0.08)'
              : 'transparent'
        }`,
        boxShadow: activeHover
          ? `0 0 22px -6px ${tech.brandHex}4A`
          : undefined,
        transform: activeHover
          ? 'translate3d(0, -3px, 0)'
          : logoVisible
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(0, 6px, 0)',
      }}
    >
      {/* Official Brand Logo — Consistent Dimensions */}
      <div
        className="flex h-11 w-11 items-center justify-center transition-all duration-300"
        style={{
          opacity: logoVisible ? 1 : 0,
          transform: logoVisible ? 'scale(1)' : 'scale(0.84)',
        }}
      >
        <TechLogo id={tech.id} className="h-9 w-9 sm:h-10 sm:w-10" />
      </div>

      {/* Clearly Readable Technology Name */}
      <span
        className="mt-2.5 text-[17.5px] leading-tight tracking-[0.02em] text-[#EDE8DF] transition-opacity duration-300 sm:text-[18.5px]"
        style={{
          opacity: labelVisible ? 1 : 0,
        }}
      >
        {tech.name}
      </span>
    </div>
  );
}

interface SkillCategoryModuleProps {
  category: SkillCategory;
  build: SkillCategoryBuildState;
  setCategoryRef: (el: HTMLDivElement | null) => void;
}

function SkillCategoryModule({
  category,
  build,
  setCategoryRef,
}: SkillCategoryModuleProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    titleProgress,
    titleTyping,
    logoProgress,
    labelProgress,
    refineProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const refined = refineProgress > 0.25;
  const interactive = surfaceOpacity >= 0.95 && labelProgress >= 0.99;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;

  const visibleTitle = sliceChars(category.title, titleProgress);
  const techCount = category.technologies.length;
  const shownLogos = Math.ceil(logoProgress * techCount);
  const shownLabels = Math.ceil(labelProgress * techCount);

  const borderColor = interactiveHover
    ? category.borderHover
    : refined
      ? category.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.12)'
        : 'transparent';

  const boxShadow = interactiveHover
    ? category.glowHover
    : refined
      ? '0 18px 40px -26px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setCategoryRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative flex ${category.colSpanClass}`}
      style={{
        transform:
          offsetX !== 0 || offsetY !== 0
            ? `translate3d(${offsetX}px, ${offsetY}px, 0)`
            : undefined,
      }}
    >
      {/* Bento Tech Showcase Module */}
      <div
        className="relative flex w-full flex-col overflow-hidden rounded-2xl transition-all duration-300"
        style={{
          opacity: surfaceOpacity > 0 ? 1 : 0,
          backgroundColor:
            surfaceOpacity > 0
              ? `rgba(20, 25, 35, ${(surfaceOpacity * 0.92).toFixed(3)})`
              : 'transparent',
          border: `1.5px solid ${borderColor}`,
          boxShadow,
        }}
      >
        {/* Top Accent Shimmer */}
        {refineProgress > 0.05 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{
              opacity: interactiveHover ? 0.95 : refineProgress * 0.68,
              background: `linear-gradient(90deg, ${category.accentHex} 0%, ${category.accentHex}40 48%, transparent 90%)`,
            }}
          />
        )}

        {/* Category Header Bar */}
        <div
          className="flex items-center gap-3 border-b border-dashed px-5 py-3.5 transition-colors duration-300 sm:px-6"
          style={{
            backgroundColor:
              surfaceOpacity > 0.25 ? category.tintBg : 'transparent',
            borderColor:
              surfaceOpacity > 0.3 ? category.dividerColor : 'transparent',
          }}
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full transition-opacity duration-300"
            style={{
              backgroundColor: category.accentHex,
              opacity: titleProgress > 0 ? 1 : 0,
            }}
          />
          <span
            className="text-[18px] leading-none tracking-[0.08em] tabular-nums transition-opacity duration-300"
            style={{
              color: category.accentHex,
              opacity: titleProgress > 0 ? 0.95 : 0,
            }}
          >
            {category.indexLabel}
          </span>
          <h3 className="relative text-[22px] leading-tight tracking-[0.02em] text-[#F5F0E6] sm:text-[24px]">
            <span className="invisible select-none" aria-hidden="true">
              {category.title}
            </span>
            {visibleTitle && (
              <span className="absolute inset-0 block whitespace-nowrap">
                {visibleTitle}
                {titleTyping && (
                  <span
                    aria-hidden="true"
                    className="animate-caret ml-0.5 inline-block h-[0.78em] w-[2px] translate-y-[0.08em] align-baseline"
                    style={{ backgroundColor: category.accentHex }}
                  />
                )}
              </span>
            )}
          </h3>
        </div>

        {/* Technology Logo & Name Grid */}
        <div
          className={`grid flex-1 items-center gap-3 p-4 sm:gap-3.5 sm:p-5 ${category.gridColsClass}`}
        >
          {category.technologies.map((tech, idx) => (
            <TechTile
              key={tech.id}
              tech={tech}
              logoVisible={idx < shownLogos}
              labelVisible={idx < shownLabels}
              interactive={interactive}
            />
          ))}
        </div>
      </div>

      {/* Temporary wireframe container drawn by the category's creator cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: `${category.accentHex}CC`,
            backgroundColor: `${category.accentHex}0A`,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: category.accentHex }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: category.accentHex }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: category.accentHex }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: category.accentHex }}
          />

          {frameProgress < 1 && frameDimensions.width > 64 && (
            <span
              className="absolute right-2.5 bottom-2 rounded px-1.5 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: category.accentHex }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function SkillsSection({
  onSectionEnterView,
  arranged = false,
}: SkillsSectionProps) {
  const anchorsRef = useRef<SkillsAnchors>({
    section: null,
    heading: null,
    categories: [null, null, null, null, null, null],
  });

  const { state, triggerBuild } = useSkillsBuilder(anchorsRef);

  const setSectionRef = useCallback((el: HTMLElement | null) => {
    anchorsRef.current.section = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.heading = el;
  }, []);

  const setCategoryRef = useCallback(
    (index: 0 | 1 | 2 | 3 | 4 | 5) => (el: HTMLDivElement | null) => {
      anchorsRef.current.categories[index] = el;
    },
    []
  );

  // Trigger the 10-cursor construction once when Skills enters the viewport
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

  if (arranged) {
    return (
      <section
        id="skills"
        aria-labelledby="skills-heading-arranged"
        className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#7BD88F]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '180ms' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#7BD88F]/25 bg-[#7BD88F]/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#7BD88F]" />
            <span className="text-[14px] tracking-[0.1em] text-[#7BD88F]">04</span>
            <h2
              id="skills-heading-arranged"
              className="text-[20px] leading-none text-[#F5F0E6]"
            >
              My Technical Skills
            </h2>
          </div>
        </div>

        <div className="arranged-scroll grid flex-1 grid-cols-2 gap-2 overflow-y-auto p-3">
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="flex flex-col overflow-hidden rounded-xl bg-[#151A24]"
              style={{ border: `1px solid ${category.borderActive}` }}
            >
              <div
                className="flex items-center gap-1.5 border-b border-dashed px-2.5 py-1"
                style={{
                  backgroundColor: category.tintBg,
                  borderColor: category.dividerColor,
                }}
              >
                <span
                  className="text-[11.5px] leading-none tabular-nums"
                  style={{ color: category.accentHex }}
                >
                  {category.indexLabel}
                </span>
                <h3 className="truncate text-[13px] leading-tight text-[#F5F0E6]">
                  {category.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 p-2">
                {category.technologies.map((tech) => (
                  <div
                    key={tech.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3EFE6]/10 bg-[#0D111A]/85 px-2 py-1"
                  >
                    <TechLogo id={tech.id} className="h-4 w-4 shrink-0" />
                    <span className="text-[12px] leading-none text-[#EDE8DF]">
                      {tech.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const visibleHeading = 'My Technical Skills'.slice(0, state.heading.typedChars);

  return (
    <section
      id="skills"
      ref={setSectionRef}
      aria-labelledby="skills-heading"
      className="relative z-10 flex w-full items-center justify-center overflow-hidden scroll-mt-20 py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle dashed section separator revealed during final refinement */}
      {state.sectionRefineProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 px-6 sm:px-10 lg:px-12"
          style={{ opacity: state.sectionRefineProgress }}
        >
          <div className="h-px w-full border-t border-dashed border-[#7BD88F]/20" />
        </div>
      )}

      {/* Temporary layout alignment rail shown while Cursor 10 aligns the Bento matrix */}
      {state.layoutGuides.visible && state.layoutGuides.opacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
          style={{ opacity: state.layoutGuides.opacity }}
        >
          <div className="absolute top-28 bottom-16 left-[12%] w-px border-l border-dashed border-[#F4A261]/35" />
          {state.layoutGuides.label && (
            <div className="absolute top-32 left-[12%] ml-3 rounded bg-[#F4A261] px-2 py-0.5 text-xs leading-none text-[#0D1017]">
              {state.layoutGuides.label}
            </div>
          )}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-6 sm:px-10 lg:px-12">
        {/* Centered "My Technical Skills" Heading — Clean, zero curly underlines */}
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
              id="skills-heading"
              className="relative text-5xl leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-6xl"
            >
              <span className="invisible select-none" aria-hidden="true">
                My Technical Skills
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

        {/* 6-Category Modular Bento Technology Matrix (Distinct from Education & Projects) */}
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {SKILL_CATEGORIES.map((category, idx) => (
            <SkillCategoryModule
              key={category.id}
              category={category}
              build={state.categories[idx]}
              setCategoryRef={setCategoryRef(idx as 0 | 1 | 2 | 3 | 4 | 5)}
            />
          ))}
        </div>
      </div>

      {/* Section-Locked 10-Cursor Overlay — Unmounts completely once Skills is built */}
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
