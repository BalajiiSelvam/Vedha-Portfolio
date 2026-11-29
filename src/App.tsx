/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CodingProfilesSection } from './components/CodingProfilesSection';
import { ContactSection } from './components/ContactSection';
import { CursorOverlay } from './components/CursorOverlay';
import { DeveloperBackground } from './components/DeveloperBackground';
import { EducationSection } from './components/EducationSection';
import { HeroLeftColumn } from './components/HeroLeftColumn';
import { HeroRightColumn } from './components/HeroRightColumn';
import { MobileRestrictedScreen } from './components/MobileRestrictedScreen';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { useIsMobileDevice } from './hooks/useIsMobileDevice';
import { useMultiCursorBuilder } from './hooks/useMultiCursorBuilder';
import {
  LayoutAnchors,
  NAV_ITEMS,
  NavItemId,
  PORTFOLIO_CONTENT,
} from './types/portfolio';

function DesktopPortfolio() {
  const [activeNav, setActiveNav] = useState<NavItemId>('Home');
  const [isArranged, setIsArranged] = useState(false);
  const homeRef = useRef<HTMLElement | null>(null);

  const anchorsRef = useRef<LayoutAnchors>({
    header: null,
    navItems: Array(NAV_ITEMS.length).fill(null),
    name: null,
    aboutDivider: null,
    aboutHeading: null,
    aboutDesc: null,
    image: null,
  });

  const setHeaderRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.header = el;
  }, []);

  const setNavItemRef = useCallback(
    (index: number, el: HTMLAnchorElement | null) => {
      anchorsRef.current.navItems[index] = el;
    },
    []
  );

  const setNameRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.name = el;
  }, []);

  const setDividerRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.aboutDivider = el;
  }, []);

  const setHeadingRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.aboutHeading = el;
  }, []);

  const setDescRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.aboutDesc = el;
  }, []);

  const setImageRef = useCallback((el: HTMLDivElement | null) => {
    anchorsRef.current.image = el;
  }, []);

  const builder = useMultiCursorBuilder(anchorsRef);

  const scrollToSection = useCallback((item: NavItemId) => {
    if (item === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (item === 'Education') {
      document
        .getElementById('education')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (item === 'Projects') {
      document
        .getElementById('projects')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (item === 'Skills') {
      document
        .getElementById('skills')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (item === 'Coding Profiles') {
      document
        .getElementById('coding-profiles')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (item === 'Contact') {
      document
        .getElementById('contact')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectNav = useCallback(
    (item: NavItemId) => {
      setActiveNav(item);
      if (isArranged) {
        setIsArranged(false);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            scrollToSection(item);
          });
        });
        return;
      }
      scrollToSection(item);
    },
    [isArranged, scrollToSection]
  );

  const handleToggleArrange = useCallback(() => {
    setIsArranged((prev) => {
      const next = !prev;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return next;
    });
  }, []);

  const handleEducationEnterView = useCallback(() => {
    setActiveNav('Education');
  }, []);

  const handleProjectsEnterView = useCallback(() => {
    setActiveNav('Projects');
  }, []);

  const handleSkillsEnterView = useCallback(() => {
    setActiveNav('Skills');
  }, []);

  const handleCodingProfilesEnterView = useCallback(() => {
    setActiveNav('Coding Profiles');
  }, []);

  const handleContactEnterView = useCallback(() => {
    setActiveNav('Contact');
  }, []);

  useEffect(() => {
    if (isArranged) return;
    const el = homeRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            setActiveNav('Home');
          }
        }
      },
      { threshold: [0.55] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isArranged]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-black text-[#F3EFE6]">
      {/* Cursor 6 (Developer Code Background FX), Cursor 9 (Layout Guides), Cursor 10 (Corner Accents) */}
      <DeveloperBackground
        background={builder.background}
        layout={builder.layout}
        finalStyle={builder.finalStyle}
      />

      {/* Cursor 1 (Navigation Bar) & Cursor 7 (Navigation Styling) + Top-Right Arrange Button */}
      <Navbar
        build={builder.nav}
        finalStyle={builder.finalStyle}
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        isArranged={isArranged}
        onToggleArrange={handleToggleArrange}
        setHeaderRef={setHeaderRef}
        setNavItemRef={setNavItemRef}
      />

      {isArranged ? (
        /* Single-Screen Panoramic Overview: All 6 Sections Arranged Horizontally */
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3 px-4 py-3 md:grid-cols-2 lg:h-[calc(100vh-5.5rem)] lg:grid-cols-3 lg:grid-rows-2 lg:overflow-hidden sm:px-6">
          {/* Panel 01 — Home */}
          <main
            id="home"
            aria-labelledby="home-heading-arranged"
            className="animate-arrange-panel flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#F4A261]/30 bg-[#111621]/92 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]"
            style={{ animationDelay: '0ms' }}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#F4A261]/25 bg-[#F4A261]/[0.05] px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#F4A261]" />
                <span className="text-[14px] tracking-[0.1em] text-[#F4A261]">01</span>
                <h2
                  id="home-heading-arranged"
                  className="text-[20px] leading-none text-[#F5F0E6]"
                >
                  Home
                </h2>
              </div>
            </div>

            <div className="arranged-scroll grid flex-1 grid-cols-[1.2fr_0.8fr] items-center gap-3 overflow-y-auto p-3.5">
              <div className="flex min-w-0 flex-col">
                <h1 className="text-[32px] leading-[1.04] tracking-[0.015em] text-[#F5F0E6]">
                  {PORTFOLIO_CONTENT.firstName}{' '}
                  <span className="text-[#F4A261]">
                    {PORTFOLIO_CONTENT.lastName}
                  </span>
                </h1>
                <div className="my-2 h-px w-12 bg-[#F4A261]/45" />
                <h3 className="text-[18px] leading-tight text-[#EDE8DF]">
                  {PORTFOLIO_CONTENT.aboutHeading}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.45] text-[#C4CAD6]">
                  {PORTFOLIO_CONTENT.aboutDescription}
                </p>
              </div>

              <div className="flex h-full items-center justify-center">
                <div className="flex aspect-[3/4] max-h-[220px] w-full flex-col overflow-hidden rounded-xl border border-[#F4A261]/35 bg-[#141822]">
                  <div
                    aria-hidden="true"
                    className="flex h-5 shrink-0 items-center gap-1 border-b border-[#252C3D] bg-[#181D2A] px-2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F28482]/80" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E9C46A]/80" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7BD88F]/80" />
                  </div>
                  <img
                    src={PORTFOLIO_CONTENT.portraitUrl}
                    alt={PORTFOLIO_CONTENT.portraitAlt}
                    className="min-h-0 w-full flex-1 object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </main>

          {/* Panel 02 — Education */}
          <EducationSection arranged />

          {/* Panel 03 — Projects */}
          <ProjectsSection arranged />

          {/* Panel 04 — Skills */}
          <SkillsSection arranged />

          {/* Panel 05 — Coding Profiles */}
          <CodingProfilesSection arranged />

          {/* Panel 06 — Contact */}
          <ContactSection arranged />
        </div>
      ) : (
        <>
          {/* Main Split Homepage: Centered Left (Name + About Me) & Balanced Right (Profile Image) */}
          <main
            id="home"
            ref={homeRef}
            className="relative z-10 mx-auto flex w-full max-w-[1160px] items-center justify-center scroll-mt-20 px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-14"
          >
            <div className="grid w-full grid-cols-1 items-center justify-items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <HeroLeftColumn
                nameBuild={builder.name}
                aboutHeadingBuild={builder.aboutHeading}
                aboutDescBuild={builder.aboutDesc}
                layoutBuild={builder.layout}
                finalStyle={builder.finalStyle}
                setNameRef={setNameRef}
                setDividerRef={setDividerRef}
                setHeadingRef={setHeadingRef}
                setDescRef={setDescRef}
              />

              <HeroRightColumn
                imageBuild={builder.image}
                layoutBuild={builder.layout}
                finalStyle={builder.finalStyle}
                setImageRef={setImageRef}
              />
            </div>
          </main>

          {/* Education Section — 10-Cursor Interactive Construction on Scroll/Navigation */}
          <EducationSection onSectionEnterView={handleEducationEnterView} />

          {/* Projects Section — 10-Cursor Interactive Construction on Scroll/Navigation */}
          <ProjectsSection onSectionEnterView={handleProjectsEnterView} />

          {/* Skills Section — 10-Cursor Interactive Construction on Scroll/Navigation */}
          <SkillsSection onSectionEnterView={handleSkillsEnterView} />

          {/* Coding Profiles Section — 10-Cursor Interactive Construction on Scroll/Navigation */}
          <CodingProfilesSection
            onSectionEnterView={handleCodingProfilesEnterView}
          />

          {/* Contact Section — 10-Cursor Interactive Construction on Scroll/Navigation */}
          <ContactSection onSectionEnterView={handleContactEnterView} />
        </>
      )}

      {/* 10 Simultaneous Animated Developer Cursors for Homepage — Unmounts cleanly upon completion */}
      <CursorOverlay cursors={builder.cursors} allDone={builder.allDone} />
    </div>
  );
}

export default function App() {
  const isMobile = useIsMobileDevice();

  if (isMobile) {
    return <MobileRestrictedScreen />;
  }

  return <DesktopPortfolio />;
}
