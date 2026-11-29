import { ArrowUpRight, Github } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useProjectsBuilder } from '../hooks/useProjectsBuilder';
import {
  PROJECT_RECORDS,
  ProjectRecord,
  ProjectRowBuildState,
  ProjectsAnchors,
} from '../types/projects';

interface ProjectsSectionProps {
  onSectionEnterView?: () => void;
  arranged?: boolean;
}

function sliceChars(text: string, progress: number): string {
  if (progress <= 0) return '';
  if (progress >= 1) return text;
  const count = Math.min(text.length, Math.max(1, Math.ceil(progress * text.length)));
  return text.slice(0, count);
}

interface ProjectShowcaseRowProps {
  project: ProjectRecord;
  build: ProjectRowBuildState;
  setRowRef: (el: HTMLDivElement | null) => void;
}

interface ProjectCardTheme {
  accentHex: string;
  leftTintBg: string;
  borderActive: string;
  borderHover: string;
  dividerColor: string;
  glowHover: string;
  wireBg: string;
  wireBorder: string;
}

// Mirrors the exact colour palette of the three Education cards (SSLC, HSC, B.Tech)
const PROJECT_CARD_THEMES: Record<ProjectRecord['id'], ProjectCardTheme> = {
  'fake-job-detector': {
    accentHex: '#7BD88F',
    leftTintBg: 'rgba(123, 216, 143, 0.065)',
    borderActive: 'rgba(123, 216, 143, 0.36)',
    borderHover: 'rgba(123, 216, 143, 0.72)',
    dividerColor: 'rgba(123, 216, 143, 0.26)',
    glowHover:
      '0 0 28px -4px rgba(123, 216, 143, 0.32), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireBg: 'rgba(123, 216, 143, 0.05)',
    wireBorder: 'rgba(123, 216, 143, 0.82)',
  },
  myai: {
    accentHex: '#F4A261',
    leftTintBg: 'rgba(244, 162, 97, 0.07)',
    borderActive: 'rgba(244, 162, 97, 0.38)',
    borderHover: 'rgba(244, 162, 97, 0.74)',
    dividerColor: 'rgba(244, 162, 97, 0.28)',
    glowHover:
      '0 0 28px -4px rgba(244, 162, 97, 0.34), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireBg: 'rgba(244, 162, 97, 0.05)',
    wireBorder: 'rgba(244, 162, 97, 0.82)',
  },
  drawz: {
    accentHex: '#7AA2F7',
    leftTintBg: 'rgba(122, 162, 247, 0.07)',
    borderActive: 'rgba(122, 162, 247, 0.4)',
    borderHover: 'rgba(122, 162, 247, 0.76)',
    dividerColor: 'rgba(122, 162, 247, 0.28)',
    glowHover:
      '0 0 28px -4px rgba(122, 162, 247, 0.34), 0 22px 48px -24px rgba(0, 0, 0, 0.88)',
    wireBg: 'rgba(122, 162, 247, 0.05)',
    wireBorder: 'rgba(122, 162, 247, 0.82)',
  },
};

function ProjectShowcaseRow({
  project,
  build,
  setRowRef,
}: ProjectShowcaseRowProps) {
  const theme = PROJECT_CARD_THEMES[project.id];
  const [isHovered, setIsHovered] = useState(false);

  const {
    frameProgress,
    showFrame,
    surfaceOpacity,
    titleProgress,
    titleTyping,
    metaProgress,
    descProgress,
    descTyping,
    stackProgress,
    linkProgress,
    refineProgress,
    offsetX,
    offsetY,
    frameDimensions,
  } = build;

  const refined = refineProgress > 0.25;
  const interactiveHover = isHovered && surfaceOpacity >= 0.95;

  const visibleTitle = sliceChars(project.name, titleProgress);
  const visibleDate = sliceChars(project.date, metaProgress);
  const visibleDesc = sliceChars(project.description, descProgress);

  const stackString = project.techStack ? project.techStack.join(' | ') : '';
  const visibleStackCount = project.techStack
    ? Math.ceil(stackProgress * project.techStack.length)
    : 0;

  const borderColor = interactiveHover
    ? theme.borderHover
    : refined
      ? theme.borderActive
      : surfaceOpacity > 0.05
        ? 'rgba(243, 239, 230, 0.12)'
        : 'transparent';

  const boxShadow = interactiveHover
    ? theme.glowHover
    : refined
      ? '0 20px 44px -26px rgba(0, 0, 0, 0.85)'
      : undefined;

  return (
    <div
      ref={setRowRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full"
      style={{
        transform:
          offsetX !== 0 || offsetY !== 0
            ? `translate3d(${offsetX}px, ${offsetY}px, 0)`
            : undefined,
      }}
    >
      {/* 30% Left / 70% Right Project Card with Matching Education Card Colour Theme */}
      <article
        className="relative overflow-hidden rounded-2xl transition-all duration-300"
        style={{
          opacity: surfaceOpacity > 0 ? 1 : 0,
          backgroundColor:
            surfaceOpacity > 0
              ? `rgba(21, 26, 36, ${(surfaceOpacity * 0.94).toFixed(3)})`
              : 'transparent',
          border: `1.5px solid ${borderColor}`,
          boxShadow,
          transform: interactiveHover ? 'translate3d(0, -3px, 0)' : undefined,
        }}
      >
        {/* Top edge accent shimmer in card's theme colour */}
        {refineProgress > 0.05 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{
              opacity: interactiveHover ? 0.95 : refineProgress * 0.72,
              background: `linear-gradient(90deg, ${theme.accentHex} 0%, ${theme.accentHex}45 40%, transparent 88%)`,
            }}
          />
        )}

        <div className="grid min-h-[220px] grid-cols-1 md:grid-cols-[30%_70%]">
          {/* LEFT SIDE – 30%: 1) Project Number, 2) Project Name, 3) Date / Status, 4) GitHub Link */}
          <div
            className="flex flex-col justify-center border-b border-dashed p-6 sm:p-7 md:border-r md:border-b-0"
            style={{
              backgroundColor:
                surfaceOpacity > 0.2 ? theme.leftTintBg : 'transparent',
              borderColor:
                surfaceOpacity > 0.3 ? theme.dividerColor : 'transparent',
            }}
          >
            {/* 1. Project Number — Prominent at the top */}
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full transition-opacity duration-300"
                style={{
                  backgroundColor: theme.accentHex,
                  opacity: titleProgress > 0 ? 1 : 0,
                }}
              />
              <span
                className="text-[34px] leading-none tracking-[0.08em] tabular-nums transition-opacity duration-300 sm:text-[38px]"
                style={{
                  color: theme.accentHex,
                  opacity: titleProgress > 0 ? 1 : 0,
                }}
              >
                {project.indexLabel}
              </span>
            </div>

            {/* 2. Project Name — Immediately below the number */}
            <h3 className="relative mt-3 text-[25px] leading-[1.2] tracking-[0.015em] text-[#F5F0E6] sm:text-[27px]">
              <span className="invisible select-none" aria-hidden="true">
                {project.name}
              </span>
              {visibleTitle && (
                <span className="absolute inset-0 block">
                  {visibleTitle}
                  {titleTyping && (
                    <span
                      aria-hidden="true"
                      className="animate-caret ml-0.5 inline-block h-[0.78em] w-[2.5px] translate-y-[0.06em] align-baseline"
                      style={{ backgroundColor: theme.accentHex }}
                    />
                  )}
                </span>
              )}
            </h3>

            {/* 3. Project Date / Status — Directly below Project Name */}
            <div
              className="mt-3.5 flex items-baseline gap-2 transition-opacity duration-300"
              style={{ opacity: metaProgress > 0 ? 1 : 0 }}
            >
              <span className="text-[15.5px] tracking-[0.04em] text-[#8E96A8]">
                Date:
              </span>
              <span className="text-[19px] leading-tight text-[#EDE8DF] tabular-nums">
                {visibleDate || project.date}
              </span>
            </div>

            {/* 4. GitHub Link — Directly below Date (empty position for Project 01) */}
            <div className="mt-2 flex min-h-[28px] items-center">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkProgress >= 1 ? 0 : -1}
                  className="group/link inline-flex items-center gap-1.5 text-[19px] leading-tight transition-all duration-200 hover:text-[#F5F0E6] focus-visible:outline-none focus-visible:ring-1"
                  style={{
                    color: theme.accentHex,
                    opacity: linkProgress > 0 ? 1 : 0,
                  }}
                >
                  <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <span aria-hidden="true" className="block h-[24px]" />
              )}
            </div>
          </div>

          {/* RIGHT SIDE – 70%: Complete Project Description & Technology Stack */}
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="relative text-[19px] leading-[1.68] tracking-[0.015em] text-[#C4CAD6] sm:text-[20.5px]">
              <span className="invisible select-none" aria-hidden="true">
                {project.description}
              </span>
              {visibleDesc && (
                <span className="absolute inset-0 block">
                  {visibleDesc}
                  {descTyping && (
                    <span
                      aria-hidden="true"
                      className="animate-caret ml-0.5 inline-block h-[0.84em] w-[2.5px] translate-y-[0.1em] align-baseline"
                      style={{ backgroundColor: theme.accentHex }}
                    />
                  )}
                </span>
              )}
            </p>

            {/* Technology Stack (only displayed where applicable; never invented for Project 01) */}
            {project.techStack && (
              <div
                className="mt-5 border-t border-dashed pt-4 transition-colors duration-300"
                style={{
                  borderColor:
                    stackProgress > 0.05 ? theme.dividerColor : 'transparent',
                }}
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[17.5px] sm:text-[18.5px]">
                  <span
                    className="mr-0.5 text-[16px] tracking-[0.04em] text-[#8E96A8] transition-opacity duration-300"
                    style={{ opacity: stackProgress > 0 ? 1 : 0 }}
                  >
                    Tech Stack:
                  </span>
                  <span className="relative inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="sr-only">{stackString}</span>
                    {project.techStack.map((tech, idx) => {
                      const isShown = idx < visibleStackCount;
                      return (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-2.5 transition-opacity duration-300"
                          style={{ opacity: isShown ? 1 : 0 }}
                        >
                          <span
                            className="tracking-[0.02em]"
                            style={{ color: theme.accentHex }}
                          >
                            {tech}
                          </span>
                          {idx < project.techStack!.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="text-[#5C6475]"
                            >
                              |
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      {/* Temporary wireframe container drawn by the project's creator cursor */}
      {showFrame && frameProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-2xl border"
          style={{
            width: `${frameProgress * 100}%`,
            height: `${frameProgress * 100}%`,
            borderColor: theme.wireBorder,
            backgroundColor: theme.wireBg,
          }}
        >
          <span
            className="absolute -top-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.accentHex }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.accentHex }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.accentHex }}
          />
          <span
            className="absolute -right-1 -bottom-1 h-2 w-2 border bg-[#0E121B]"
            style={{ borderColor: theme.accentHex }}
          />

          {frameProgress < 1 && frameDimensions.width > 64 && (
            <span
              className="absolute right-3 bottom-2.5 rounded px-2 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]"
              style={{ backgroundColor: theme.accentHex }}
            >
              {frameDimensions.width} × {frameDimensions.height}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectsSection({
  onSectionEnterView,
  arranged = false,
}: ProjectsSectionProps) {
  const anchorsRef = useRef<ProjectsAnchors>({
    section: null,
    heading: null,
    rows: [null, null, null],
  });

  const { state, triggerBuild } = useProjectsBuilder(anchorsRef);

  const setSectionRef = useCallback((el: HTMLElement | null) => {
    anchorsRef.current.section = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.heading = el;
  }, []);

  const setRowRef = useCallback(
    (index: 0 | 1 | 2) => (el: HTMLDivElement | null) => {
      anchorsRef.current.rows[index] = el;
    },
    []
  );

  // Trigger the 10-cursor construction once when the Projects section enters view in vertical mode
  useEffect(() => {
    if (arranged) return;
    const el = anchorsRef.current.section;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
            triggerBuild();
            onSectionEnterView?.();
          }
        }
      },
      { threshold: [0.25, 0.45] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [arranged, triggerBuild, onSectionEnterView]);

  if (arranged) {
    return (
      <section
        id="projects"
        aria-labelledby="projects-heading-arranged"
        className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#7AA2F7]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '120ms' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#7AA2F7]/25 bg-[#7AA2F7]/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#7AA2F7]" />
            <span className="text-[14px] tracking-[0.1em] text-[#7AA2F7]">03</span>
            <h2
              id="projects-heading-arranged"
              className="text-[20px] leading-none text-[#F5F0E6]"
            >
              My Projects
            </h2>
          </div>
        </div>

        <div className="arranged-scroll flex flex-1 flex-col gap-2 overflow-y-auto p-3">
          {PROJECT_RECORDS.map((project) => {
            const theme = PROJECT_CARD_THEMES[project.id];
            return (
              <article
                key={project.id}
                className="grid grid-cols-[30%_70%] overflow-hidden rounded-xl bg-[#151A24]"
                style={{ border: `1px solid ${theme.borderActive}` }}
              >
                {/* Left 30%: Number, Name, Date, GitHub */}
                <div
                  className="flex flex-col justify-center border-r border-dashed p-2.5"
                  style={{
                    backgroundColor: theme.leftTintBg,
                    borderColor: theme.dividerColor,
                  }}
                >
                  <span
                    className="text-[16px] leading-none tracking-[0.08em] tabular-nums"
                    style={{ color: theme.accentHex }}
                  >
                    {project.indexLabel}
                  </span>
                  <h3 className="mt-0.5 text-[13.5px] leading-tight text-[#F5F0E6]">
                    {project.name}
                  </h3>
                  <span className="mt-1 text-[11.5px] text-[#9AA3B5]">
                    {project.date}
                  </span>
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[12px] hover:text-[#F5F0E6]"
                      style={{ color: theme.accentHex }}
                    >
                      <Github className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>

                {/* Right 70%: Description + Tech Stack */}
                <div className="flex flex-col justify-center p-2.5">
                  <p className="text-[12px] leading-[1.35] text-[#C4CAD6]">
                    {project.description}
                  </p>
                  {project.techStack && (
                    <div
                      className="mt-1.5 flex flex-wrap items-center gap-x-1.5 border-t border-dashed pt-1 text-[11.5px]"
                      style={{ borderColor: theme.dividerColor }}
                    >
                      {project.techStack.map((tech, idx) => (
                        <span key={tech} className="inline-flex items-center gap-1.5">
                          <span style={{ color: theme.accentHex }}>{tech}</span>
                          {idx < project.techStack!.length - 1 && (
                            <span className="text-[#5C6475]">|</span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const visibleHeading = 'My Projects'.slice(0, state.heading.typedChars);

  return (
    <section
      id="projects"
      ref={setSectionRef}
      aria-labelledby="projects-heading"
      className="relative z-10 flex w-full items-center justify-center overflow-hidden scroll-mt-20 py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle dashed section separator that fades in during final refinement */}
      {state.sectionRefineProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 px-6 sm:px-10 lg:px-12"
          style={{ opacity: state.sectionRefineProgress }}
        >
          <div className="h-px w-full border-t border-dashed border-[#7AA2F7]/20" />
        </div>
      )}

      {/* Temporary layout alignment rail shown while Cursor 10 aligns all 3 projects */}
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
        {/* Centered "My Projects" Heading — Clean, zero curly underlines */}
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
              id="projects-heading"
              className="relative text-5xl leading-[1.08] tracking-[0.02em] transition-colors duration-500 sm:text-6xl"
            >
              <span className="invisible select-none" aria-hidden="true">
                My Projects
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

        {/* Three Stacked Horizontal Developer Showcase Panels */}
        <div className="flex w-full flex-col gap-5 lg:gap-6">
          {PROJECT_RECORDS.map((project, idx) => (
            <ProjectShowcaseRow
              key={project.id}
              project={project}
              build={state.rows[idx]}
              setRowRef={setRowRef(idx as 0 | 1 | 2)}
            />
          ))}
        </div>
      </div>

      {/* Section-Locked 10-Cursor Overlay — Unmounts completely once Projects is built */}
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
