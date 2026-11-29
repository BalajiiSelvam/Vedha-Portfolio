import { useEffect, useRef, useState } from 'react';
import {
  BuilderState,
  CursorVisualState,
  LayoutAnchors,
  NAV_ITEMS,
  PORTFOLIO_CONTENT,
} from '../types/portfolio';

const INITIAL_DELAY_MS = 480;
const EXIT_START_MS = 7050;
const EXIT_DURATION_MS = 560;
const TOTAL_DURATION_MS = EXIT_START_MS + EXIT_DURATION_MS + 60;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function progressBetween(t: number, start: number, end: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  return (t - start) / (end - start);
}

function easeInOutCubic(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function quadBezier(
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number,
  t: number
): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * p0x + 2 * u * t * cx + t * t * p1x,
    y: u * u * p0y + 2 * u * t * cy + t * t * p1y,
  };
}

interface MeasuredRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface MeasuredLayout {
  vw: number;
  vh: number;
  header: MeasuredRect;
  navItems: MeasuredRect[];
  name: MeasuredRect;
  aboutDivider: MeasuredRect;
  aboutHeading: MeasuredRect;
  aboutDesc: MeasuredRect;
  image: MeasuredRect;
}

function rectOf(el: HTMLElement | null, fallback: MeasuredRect): MeasuredRect {
  if (!el) return fallback;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return fallback;
  return {
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  };
}

function measureLayout(anchors: LayoutAnchors): MeasuredLayout {
  const vw = window.innerWidth || 1440;
  const vh = window.innerHeight || 900;

  const header = rectOf(anchors.header, {
    left: 48,
    top: 0,
    right: vw - 48,
    bottom: 80,
    width: vw - 96,
    height: 80,
  });

  const navItems = NAV_ITEMS.map((_, idx) => {
    const startX = vw * 0.3 + idx * 112;
    return rectOf(anchors.navItems[idx] ?? null, {
      left: startX,
      top: 28,
      right: startX + 76,
      bottom: 52,
      width: 76,
      height: 24,
    });
  });

  const name = rectOf(anchors.name, {
    left: vw * 0.1,
    top: vh * 0.32,
    right: vw * 0.46,
    bottom: vh * 0.42,
    width: vw * 0.36,
    height: 76,
  });

  const aboutDivider = rectOf(anchors.aboutDivider, {
    left: name.left,
    top: name.bottom + 36,
    right: name.left + 48,
    bottom: name.bottom + 37,
    width: 48,
    height: 1,
  });

  const aboutHeading = rectOf(anchors.aboutHeading, {
    left: name.left,
    top: aboutDivider.bottom + 20,
    right: name.left + 128,
    bottom: aboutDivider.bottom + 48,
    width: 128,
    height: 28,
  });

  const aboutDesc = rectOf(anchors.aboutDesc, {
    left: name.left,
    top: aboutHeading.bottom + 16,
    right: name.left + 490,
    bottom: aboutHeading.bottom + 126,
    width: 490,
    height: 110,
  });

  const image = rectOf(anchors.image, {
    left: vw * 0.62,
    top: vh * 0.18,
    right: vw * 0.88,
    bottom: vh * 0.82,
    width: 390,
    height: 520,
  });

  return {
    vw,
    vh,
    header,
    navItems,
    name,
    aboutDivider,
    aboutHeading,
    aboutDesc,
    image,
  };
}

function createEmptyState(): BuilderState {
  return {
    cursors: [],
    nav: {
      barLineProgress: 0,
      visibleCount: 0,
      activeItemTyping: null,
      highlightIndex: null,
      stylingProgress: 0,
      styledUpTo: -1,
      activeUnderlineProgress: 0,
      showNavGuides: false,
      done: false,
    },
    name: {
      boxProgress: 0,
      showBox: false,
      typedChars: 0,
      typingActive: false,
      typographyProgress: 0,
      showTypeOverlay: false,
      done: false,
    },
    aboutHeading: {
      dividerProgress: 0,
      boxProgress: 0,
      showBox: false,
      typedChars: 0,
      typingActive: false,
      typographyProgress: 0,
      done: false,
    },
    aboutDesc: {
      boxProgress: 0,
      showBox: false,
      typedChars: 0,
      typingActive: false,
      typographyProgress: 0,
      done: false,
    },
    image: {
      frameProgress: 0,
      showFrame: false,
      revealProgress: 0,
      revealing: false,
      imageScale: 1.06,
      frameDimensions: { width: 0, height: 0 },
      done: false,
    },
    background: {
      gridProgress: 0,
      particleProgress: 0,
      ambientGlowProgress: 0,
      emitterPos: { x: 0, y: 0, active: false },
      done: false,
    },
    layout: {
      leftShiftX: 0,
      leftShiftY: 0,
      aboutGapOffset: 0,
      rightShiftX: 0,
      rightShiftY: 0,
      showGridGuides: false,
      guideOpacity: 0,
      activeSpacingLabel: null,
      done: false,
    },
    finalStyle: {
      polishProgress: 0,
      portraitGlowProgress: 0,
      accentHighlightProgress: 0,
      cornerAccentsProgress: 0,
      sweepingEdge: false,
      done: false,
    },
    allDone: false,
  };
}

function createCompletedState(): BuilderState {
  return {
    cursors: [],
    nav: {
      barLineProgress: 1,
      visibleCount: NAV_ITEMS.length,
      activeItemTyping: null,
      highlightIndex: null,
      stylingProgress: 1,
      styledUpTo: NAV_ITEMS.length - 1,
      activeUnderlineProgress: 1,
      showNavGuides: false,
      done: true,
    },
    name: {
      boxProgress: 1,
      showBox: false,
      typedChars: PORTFOLIO_CONTENT.fullName.length,
      typingActive: false,
      typographyProgress: 1,
      showTypeOverlay: false,
      done: true,
    },
    aboutHeading: {
      dividerProgress: 1,
      boxProgress: 1,
      showBox: false,
      typedChars: PORTFOLIO_CONTENT.aboutHeading.length,
      typingActive: false,
      typographyProgress: 1,
      done: true,
    },
    aboutDesc: {
      boxProgress: 1,
      showBox: false,
      typedChars: PORTFOLIO_CONTENT.aboutDescription.length,
      typingActive: false,
      typographyProgress: 1,
      done: true,
    },
    image: {
      frameProgress: 1,
      showFrame: false,
      revealProgress: 1,
      revealing: false,
      imageScale: 1,
      frameDimensions: { width: 400, height: 533 },
      done: true,
    },
    background: {
      gridProgress: 1,
      particleProgress: 1,
      ambientGlowProgress: 1,
      emitterPos: { x: 0, y: 0, active: false },
      done: true,
    },
    layout: {
      leftShiftX: 0,
      leftShiftY: 0,
      aboutGapOffset: 0,
      rightShiftX: 0,
      rightShiftY: 0,
      showGridGuides: false,
      guideOpacity: 0,
      activeSpacingLabel: null,
      done: true,
    },
    finalStyle: {
      polishProgress: 1,
      portraitGlowProgress: 1,
      accentHighlightProgress: 1,
      cornerAccentsProgress: 1,
      sweepingEdge: false,
      done: true,
    },
    allDone: true,
  };
}

function evaluateTimeline(t: number, layout: MeasuredLayout): BuilderState {
  if (t < INITIAL_DELAY_MS) {
    return createEmptyState();
  }
  if (t >= TOTAL_DURATION_MS) {
    return createCompletedState();
  }

  const exitProgress = easeInOutCubic(
    progressBetween(t, EXIT_START_MS, EXIT_START_MS + EXIT_DURATION_MS)
  );
  const entryOpacity = easeOutQuart(
    progressBetween(t, INITIAL_DELAY_MS, INITIAL_DELAY_MS + 260)
  );
  const globalCursorOpacity = entryOpacity * (1 - exitProgress);

  const { vw, vh, header, navItems, name, aboutDivider, aboutHeading, aboutDesc, image } =
    layout;

  // =========================================================================
  // CURSOR 9 — LAYOUT (computed early so shifts inform live element positions)
  // =========================================================================
  let layX = vw * 0.5;
  let layY = -36;
  let layClicking = false;
  let layClickSeq = 0;
  let leftShiftX = 20;
  let leftShiftY = -12;
  let aboutGapOffset = -14;
  let rightShiftX = -18;
  let rightShiftY = 16;
  let showGridGuides = false;
  let guideOpacity = 0;
  let activeSpacingLabel: string | null = null;
  let layoutDone = false;

  const splitCenterX = vw * 0.53;

  if (t < 1150) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1150));
    const pt = quadBezier(
      vw * 0.52,
      -34,
      vw * 0.48,
      vh * 0.14,
      splitCenterX,
      header.bottom + 14,
      p
    );
    layX = pt.x;
    layY = pt.y;
  } else if (t < 2450) {
    // Pull vertical split guide down the center of the homepage
    const p = easeInOutCubic(progressBetween(t, 1150, 2450));
    showGridGuides = true;
    guideOpacity = Math.min(1, p * 1.4);
    layX = splitCenterX;
    layY = lerp(header.bottom + 14, vh * 0.84, p);
    layClicking = t < 1280;
    layClickSeq = 1;
  } else if (t < 3350) {
    // Move to left column edge and snap Name/Left block into grid alignment
    showGridGuides = true;
    guideOpacity = 1;
    if (t < 2800) {
      const p = easeInOutCubic(progressBetween(t, 2450, 2800));
      layX = lerp(splitCenterX, name.left + leftShiftX, p);
      layY = lerp(vh * 0.84, name.top + name.height * 0.5 + leftShiftY, p);
      layClickSeq = 1;
    } else {
      const p = easeOutQuart(progressBetween(t, 2800, 3350));
      leftShiftX = lerp(20, 0, p);
      leftShiftY = lerp(-12, 0, p);
      layX = name.left + leftShiftX;
      layY = name.top + name.height * 0.5 + leftShiftY;
      activeSpacingLabel = 'align: left-grid';
      layClicking = t < 2920;
      layClickSeq = 2;
    }
  } else if (t < 4650) {
    // Adjust vertical spacing gap between Name and About Me
    showGridGuides = true;
    guideOpacity = 1;
    leftShiftX = 0;
    leftShiftY = 0;
    if (t < 3850) {
      const p = easeInOutCubic(progressBetween(t, 3350, 3850));
      layX = lerp(name.left, aboutDivider.left + 24, p);
      layY = lerp(name.top + name.height * 0.5, aboutDivider.top + aboutGapOffset, p);
      layClickSeq = 2;
    } else {
      const p = easeOutQuart(progressBetween(t, 3850, 4650));
      aboutGapOffset = lerp(-14, 0, p);
      layX = aboutDivider.left + 24;
      layY = aboutDivider.top + aboutGapOffset;
      activeSpacingLabel = 'gap: 48px';
      layClicking = t < 3980;
      layClickSeq = 3;
    }
  } else if (t < 5950) {
    // Move across to right portrait column and align into final balance
    showGridGuides = true;
    guideOpacity = 1;
    leftShiftX = 0;
    leftShiftY = 0;
    aboutGapOffset = 0;
    if (t < 5150) {
      const p = easeInOutCubic(progressBetween(t, 4650, 5150));
      const pt = quadBezier(
        aboutDivider.left + 24,
        aboutDivider.top,
        splitCenterX,
        image.top + image.height * 0.35,
        image.left + rightShiftX,
        image.top + image.height * 0.5 + rightShiftY,
        p
      );
      layX = pt.x;
      layY = pt.y;
      layClickSeq = 3;
    } else {
      const p = easeOutQuart(progressBetween(t, 5150, 5950));
      rightShiftX = lerp(-18, 0, p);
      rightShiftY = lerp(16, 0, p);
      layX = image.left + rightShiftX;
      layY = image.top + image.height * 0.5 + rightShiftY;
      activeSpacingLabel = 'col-split: balanced';
      layClicking = t < 5270;
      layClickSeq = 4;
    }
  } else {
    leftShiftX = 0;
    leftShiftY = 0;
    aboutGapOffset = 0;
    rightShiftX = 0;
    rightShiftY = 0;
    const fadeP = progressBetween(t, 5950, 6350);
    showGridGuides = fadeP < 1;
    guideOpacity = 1 - easeOutQuart(fadeP);
    activeSpacingLabel = null;
    layoutDone = fadeP >= 1;
    layX = image.left - lerp(0, 28, easeOutQuart(fadeP)) - exitProgress * 22;
    layY =
      image.top +
      image.height * 0.5 +
      lerp(0, 40, easeOutQuart(fadeP)) +
      exitProgress * 56;
    layClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 1 — NAVIGATION BAR (creates bar hairline & 5 nav links)
  // =========================================================================
  let navX = -32;
  let navY = 20;
  let navClicking = false;
  let navClickSeq = 0;
  let barLineProgress = 0;
  let visibleCount = 0;
  let activeItemTyping: { index: number; progress: number } | null = null;
  let highlightIndex: number | null = null;
  let navCreateDone = false;

  if (t < 900) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 900));
    const pt = quadBezier(
      -34,
      16,
      header.left * 0.4,
      header.bottom + 28,
      header.left,
      header.bottom,
      p
    );
    navX = pt.x;
    navY = pt.y;
  } else if (t < 1650) {
    const p = easeInOutCubic(progressBetween(t, 900, 1650));
    barLineProgress = p;
    navX = lerp(header.left, header.right, p);
    navY = header.bottom;
    navClicking = t < 1020;
    navClickSeq = 1;
  } else if (t < 4350) {
    barLineProgress = 1;
    const itemWindow = (4350 - 1650) / NAV_ITEMS.length; // 540ms per item
    const elapsed = t - 1650;
    const idx = Math.min(NAV_ITEMS.length - 1, Math.floor(elapsed / itemWindow));
    const localT = (elapsed - idx * itemWindow) / itemWindow;
    const target = navItems[idx];
    const prevX = idx === 0 ? header.right : navItems[idx - 1].right;
    const prevY =
      idx === 0 ? header.bottom : navItems[idx - 1].top + navItems[idx - 1].height * 0.55;

    if (localT < 0.34) {
      const moveP = easeInOutCubic(localT / 0.34);
      const pt = quadBezier(
        prevX,
        prevY,
        (prevX + target.left) * 0.5,
        Math.min(prevY, target.top) - 16,
        target.left,
        target.top + target.height * 0.55,
        moveP
      );
      navX = pt.x;
      navY = pt.y;
      visibleCount = idx;
      navClickSeq = 1 + idx;
    } else {
      const typeP = easeOutQuart((localT - 0.34) / 0.66);
      navX = lerp(target.left, target.right + 4, typeP);
      navY = target.top + target.height * 0.55;
      visibleCount = idx;
      activeItemTyping = { index: idx, progress: typeP };
      highlightIndex = idx;
      navClicking = localT >= 0.34 && localT < 0.45;
      navClickSeq = 2 + idx;
    }
  } else {
    barLineProgress = 1;
    visibleCount = NAV_ITEMS.length;
    navCreateDone = true;
    const last = navItems[NAV_ITEMS.length - 1];
    const restP = easeOutQuart(progressBetween(t, 4350, 4800));
    navX = lerp(last.right + 4, last.right + 42, restP) + exitProgress * 40;
    navY = lerp(last.top + 12, last.top - 10, restP) - exitProgress * 46;
    navClickSeq = 6;
  }

  // =========================================================================
  // CURSOR 7 — NAVIGATION STYLING (aligns & styles nav links + active accent)
  // =========================================================================
  let navStyleX = vw + 32;
  let navStyleY = 26;
  let navStyleClicking = false;
  let navStyleClickSeq = 0;
  let navStylingProgress = 0;
  let styledUpTo = -1;
  let activeUnderlineProgress = 0;
  let showNavGuides = false;
  let navStyleDone = false;

  if (t < 1300) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1300));
    const pt = quadBezier(
      vw + 36,
      20,
      vw * 0.85,
      header.bottom + 36,
      navItems[NAV_ITEMS.length - 1].right + 28,
      header.top + 40,
      p
    );
    navStyleX = pt.x;
    navStyleY = pt.y;
  } else if (t < 2400) {
    // Establish top nav horizontal alignment guide from right to left
    const p = easeInOutCubic(progressBetween(t, 1300, 2400));
    showNavGuides = true;
    navStyleX = lerp(
      navItems[NAV_ITEMS.length - 1].right + 28,
      navItems[0].left - 24,
      p
    );
    navStyleY = header.top + 40;
    navStyleClicking = t < 1420;
    navStyleClickSeq = 1;
  } else if (t < 5200) {
    // Sweep left-to-right styling each nav item after Cursor 1 creates it
    showNavGuides = true;
    const p = easeInOutCubic(progressBetween(t, 2400, 5200));
    navStylingProgress = p;
    const startX = navItems[0].left - 16;
    const endX = navItems[NAV_ITEMS.length - 1].right + 14;
    navStyleX = lerp(startX, endX, p);
    navStyleY = header.top + 40 + Math.sin(p * Math.PI * 5) * 6;
    for (let i = 0; i < NAV_ITEMS.length; i++) {
      const center = navItems[i].left + navItems[i].width * 0.45;
      if (navStyleX >= center && i < Math.max(visibleCount, activeItemTyping ? activeItemTyping.index + 1 : 0)) {
        styledUpTo = i;
      }
    }
    const stepIdx = Math.floor(p * NAV_ITEMS.length);
    const stepLocal = p * NAV_ITEMS.length - stepIdx;
    navStyleClicking = stepLocal < 0.16;
    navStyleClickSeq = 2 + stepIdx;
  } else if (t < 6100) {
    // Return to Home link and draw glowing teal active indicator underline
    navStylingProgress = 1;
    styledUpTo = NAV_ITEMS.length - 1;
    showNavGuides = t < 5650;
    const home = navItems[0];
    if (t < 5550) {
      const p = easeInOutCubic(progressBetween(t, 5200, 5550));
      const pt = quadBezier(
        navItems[NAV_ITEMS.length - 1].right + 14,
        header.top + 40,
        (navItems[NAV_ITEMS.length - 1].right + home.left) * 0.5,
        home.bottom + 24,
        home.left,
        home.bottom + 3,
        p
      );
      navStyleX = pt.x;
      navStyleY = pt.y;
      navStyleClickSeq = 7;
    } else {
      const p = easeOutQuart(progressBetween(t, 5550, 6100));
      activeUnderlineProgress = p;
      navStyleX = lerp(home.left, home.right, p);
      navStyleY = home.bottom + 3;
      navStyleClicking = t < 5680;
      navStyleClickSeq = 8;
    }
  } else {
    navStylingProgress = 1;
    styledUpTo = NAV_ITEMS.length - 1;
    activeUnderlineProgress = 1;
    showNavGuides = false;
    navStyleDone = true;
    const home = navItems[0];
    navStyleX = home.right + 16 - exitProgress * 30;
    navStyleY = home.bottom + 14 - exitProgress * 44;
    navStyleClickSeq = 8;
  }

  // =========================================================================
  // CURSOR 2 — NAME (draws bounding box & types Adrian Vance)
  // =========================================================================
  const fullNameLen = PORTFOLIO_CONTENT.fullName.length;
  let nameX = -36;
  let nameY = name.top;
  let nameClicking = false;
  let nameClickSeq = 0;
  let nameBoxProgress = 0;
  let showNameBox = false;
  let nameTypedChars = 0;
  let nameTypingActive = false;
  let nameDone = false;

  const curNameLeft = name.left + leftShiftX;
  const curNameTop = name.top + leftShiftY;
  const curNameRight = name.right + leftShiftX;
  const curNameBottom = name.bottom + leftShiftY;

  if (t < 940) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 940));
    const pt = quadBezier(
      -38,
      name.top - 48,
      curNameLeft * 0.4,
      curNameTop - 42,
      curNameLeft,
      curNameTop,
      p
    );
    nameX = pt.x;
    nameY = pt.y;
  } else if (t < 1680) {
    const p = easeInOutCubic(progressBetween(t, 940, 1680));
    nameBoxProgress = p;
    showNameBox = true;
    nameX = lerp(curNameLeft, curNameRight, p);
    nameY = lerp(curNameTop, curNameBottom, p);
    nameClicking = t < 1070;
    nameClickSeq = 1;
  } else if (t < 1960) {
    nameBoxProgress = 1;
    showNameBox = true;
    const p = easeInOutCubic(progressBetween(t, 1680, 1960));
    nameX = lerp(curNameRight, curNameLeft + 8, p);
    nameY = lerp(curNameBottom, curNameTop + name.height * 0.56, p);
    nameClickSeq = 1;
  } else if (t < 3700) {
    nameBoxProgress = 1;
    showNameBox = true;
    nameTypingActive = true;
    const p = progressBetween(t, 1960, 3700);
    nameTypedChars = Math.min(fullNameLen, Math.floor(p * fullNameLen) + 1);
    const charRatio = nameTypedChars / fullNameLen;
    nameX = lerp(curNameLeft + 8, curNameRight - 6, charRatio);
    nameY = curNameTop + name.height * 0.56 + Math.sin(p * Math.PI * 10) * 1.5;
    nameClicking = t < 2080;
    nameClickSeq = 2;
  } else if (t < 4100) {
    nameBoxProgress = 1;
    nameTypedChars = fullNameLen;
    showNameBox = t < 3950;
    const p = easeOutQuart(progressBetween(t, 3700, 4100));
    nameX = lerp(curNameRight - 6, curNameRight + 24, p);
    nameY = lerp(curNameTop + name.height * 0.56, curNameTop - 22, p);
    nameClicking = t >= 3900 && t < 4020;
    nameClickSeq = t >= 3900 ? 3 : 2;
    nameDone = t >= 3950;
  } else {
    nameBoxProgress = 1;
    nameTypedChars = fullNameLen;
    nameDone = true;
    nameX = curNameRight + 24 - exitProgress * 44;
    nameY = curNameTop - 22 - exitProgress * 30;
    nameClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 3 — ABOUT ME HEADING (draws divider + creates About Me heading)
  // =========================================================================
  const headingLen = PORTFOLIO_CONTENT.aboutHeading.length;
  let headX = -38;
  let headY = aboutHeading.top;
  let headClicking = false;
  let headClickSeq = 0;
  let dividerProgress = 0;
  let headBoxProgress = 0;
  let showHeadBox = false;
  let headTypedChars = 0;
  let headTypingActive = false;
  let headDone = false;

  const curDivLeft = aboutDivider.left + leftShiftX;
  const curDivTop = aboutDivider.top + leftShiftY + aboutGapOffset;
  const curDivRight = aboutDivider.right + leftShiftX;
  const curHeadLeft = aboutHeading.left + leftShiftX;
  const curHeadTop = aboutHeading.top + leftShiftY + aboutGapOffset;
  const curHeadRight = aboutHeading.right + leftShiftX;
  const curHeadBottom = aboutHeading.bottom + leftShiftY + aboutGapOffset;

  if (t < 1080) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1080));
    const pt = quadBezier(
      -36,
      vh * 0.56,
      curDivLeft * 0.45,
      curDivTop + 34,
      curDivLeft,
      curDivTop,
      p
    );
    headX = pt.x;
    headY = pt.y;
  } else if (t < 1580) {
    const p = easeInOutCubic(progressBetween(t, 1080, 1580));
    dividerProgress = p;
    headX = lerp(curDivLeft, curDivRight, p);
    headY = curDivTop;
    headClicking = t < 1200;
    headClickSeq = 1;
  } else if (t < 1920) {
    dividerProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 1580, 1920));
    headX = lerp(curDivRight, curHeadLeft, p);
    headY = lerp(curDivTop, curHeadTop, p);
    headClickSeq = 1;
  } else if (t < 2480) {
    dividerProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 1920, 2480));
    headBoxProgress = p;
    showHeadBox = true;
    headX = lerp(curHeadLeft, curHeadRight, p);
    headY = lerp(curHeadTop, curHeadBottom, p);
    headClicking = t < 2040;
    headClickSeq = 2;
  } else if (t < 3550) {
    dividerProgress = 1;
    headBoxProgress = 1;
    showHeadBox = true;
    headTypingActive = true;
    const p = progressBetween(t, 2480, 3550);
    headTypedChars = Math.min(headingLen, Math.floor(p * headingLen) + 1);
    headX = lerp(curHeadLeft + 4, curHeadRight + 4, headTypedChars / headingLen);
    headY = curHeadTop + aboutHeading.height * 0.55;
    headClickSeq = 2;
  } else if (t < 3950) {
    dividerProgress = 1;
    headBoxProgress = 1;
    headTypedChars = headingLen;
    showHeadBox = t < 3800;
    const p = easeOutQuart(progressBetween(t, 3550, 3950));
    headX = lerp(curHeadRight + 4, curHeadRight + 32, p);
    headY = lerp(curHeadTop + aboutHeading.height * 0.55, curHeadTop - 8, p);
    headClicking = t >= 3760 && t < 3880;
    headClickSeq = t >= 3760 ? 3 : 2;
    headDone = t >= 3800;
  } else {
    dividerProgress = 1;
    headBoxProgress = 1;
    headTypedChars = headingLen;
    headDone = true;
    headX = curHeadRight + 32 - exitProgress * 46;
    headY = curHeadTop - 8 + exitProgress * 18;
    headClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 4 — ABOUT ME DESCRIPTION (draws text frame & types description)
  // =========================================================================
  const descLen = PORTFOLIO_CONTENT.aboutDescription.length;
  let descX = -38;
  let descY = vh * 0.85;
  let descClicking = false;
  let descClickSeq = 0;
  let descBoxProgress = 0;
  let showDescBox = false;
  let descTypedChars = 0;
  let descTypingActive = false;
  let descDone = false;

  const curDescLeft = aboutDesc.left + leftShiftX;
  const curDescTop = aboutDesc.top + leftShiftY + aboutGapOffset;
  const curDescRight = aboutDesc.right + leftShiftX;
  const curDescBottom = aboutDesc.bottom + leftShiftY + aboutGapOffset;

  if (t < 1180) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1180));
    const pt = quadBezier(
      -34,
      vh * 0.88,
      curDescLeft * 0.5,
      curDescBottom + 36,
      curDescLeft,
      curDescTop,
      p
    );
    descX = pt.x;
    descY = pt.y;
  } else if (t < 2150) {
    const p = easeInOutCubic(progressBetween(t, 1180, 2150));
    descBoxProgress = p;
    showDescBox = true;
    descX = lerp(curDescLeft, curDescRight, p);
    descY = lerp(curDescTop, curDescBottom, p);
    descClicking = t < 1300;
    descClickSeq = 1;
  } else if (t < 2450) {
    descBoxProgress = 1;
    showDescBox = true;
    const p = easeInOutCubic(progressBetween(t, 2150, 2450));
    descX = lerp(curDescRight, curDescLeft + 6, p);
    descY = lerp(curDescBottom, curDescTop + 14, p);
    descClickSeq = 1;
  } else if (t < 5350) {
    descBoxProgress = 1;
    showDescBox = true;
    descTypingActive = true;
    const p = progressBetween(t, 2450, 5350);
    descTypedChars = Math.min(descLen, Math.floor(p * descLen) + 1);
    const lines = 4;
    const exactLine = p * lines;
    const lineIdx = Math.min(lines - 1, Math.floor(exactLine));
    const lineP = exactLine - lineIdx;
    const lineH = aboutDesc.height / lines;
    descX = lerp(curDescLeft + 6, curDescRight - 14, clamp01(lineP));
    descY = curDescTop + (lineIdx + 0.55) * lineH;
    descClicking = t < 2570;
    descClickSeq = 2;
  } else if (t < 5720) {
    descBoxProgress = 1;
    descTypedChars = descLen;
    showDescBox = t < 5560;
    const p = easeOutQuart(progressBetween(t, 5350, 5720));
    descX = lerp(curDescRight - 20, curDescRight + 16, p);
    descY = lerp(curDescBottom - 10, curDescBottom + 24, p);
    descClicking = t >= 5520 && t < 5640;
    descClickSeq = t >= 5520 ? 3 : 2;
    descDone = t >= 5560;
  } else {
    descBoxProgress = 1;
    descTypedChars = descLen;
    descDone = true;
    descX = curDescRight + 16 - exitProgress * 38;
    descY = curDescBottom + 24 + exitProgress * 46;
    descClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 8 — TYPOGRAPHY (styles Name, About Heading, and Description)
  // =========================================================================
  let typeX = vw * 0.24;
  let typeY = vh + 36;
  let typeClicking = false;
  let typeClickSeq = 0;
  let nameTypographyProgress = 0;
  let showTypeOverlay = false;
  let headTypographyProgress = 0;
  let descTypographyProgress = 0;
  let typeDone = false;

  if (t < 1500) {
    // Enter from bottom-left-center and inspect typographic baseline near Name
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1500));
    const pt = quadBezier(
      vw * 0.22,
      vh + 38,
      vw * 0.06,
      vh * 0.65,
      curNameLeft - 14,
      curNameTop + name.height * 0.5,
      p
    );
    typeX = pt.x;
    typeY = pt.y;
  } else if (t < 2900) {
    // Wait/trace subtle typographic scale ticks along left axis until Name is mostly typed
    const p = easeInOutCubic(progressBetween(t, 1500, 2900));
    typeX = curNameLeft - 14 + Math.sin(p * Math.PI * 2) * 8;
    typeY = lerp(curNameTop + name.height * 0.5, curNameTop + 12, p);
    typeClicking = t < 1620;
    typeClickSeq = 1;
  } else if (t < 4350) {
    // Sweep cleanly across Name applying bold display font, tight tracking & cyan-emerald accent
    const p = easeInOutCubic(progressBetween(t, 2900, 4350));
    nameTypographyProgress = p;
    showTypeOverlay = p > 0.05 && p < 0.96;
    typeX = lerp(curNameLeft, curNameRight, p);
    typeY = curNameTop + name.height * 0.42;
    typeClicking = t < 3040;
    typeClickSeq = 2;
  } else if (t < 5250) {
    // Sweep across About Me Heading applying monospace developer teal treatment
    nameTypographyProgress = 1;
    if (t < 4620) {
      const p = easeInOutCubic(progressBetween(t, 4350, 4620));
      typeX = lerp(curNameRight, curHeadLeft, p);
      typeY = lerp(curNameTop + name.height * 0.42, curHeadTop + 12, p);
      typeClickSeq = 2;
    } else {
      const p = easeOutQuart(progressBetween(t, 4620, 5250));
      headTypographyProgress = p;
      typeX = lerp(curHeadLeft, curHeadRight + 8, p);
      typeY = curHeadTop + 12;
      typeClicking = t < 4740;
      typeClickSeq = 3;
    }
  } else if (t < 6450) {
    // Sweep across Description applying refined slate hierarchy & soft teal keyword highlights
    nameTypographyProgress = 1;
    headTypographyProgress = 1;
    if (t < 5550) {
      const p = easeInOutCubic(progressBetween(t, 5250, 5550));
      typeX = lerp(curHeadRight + 8, curDescLeft, p);
      typeY = lerp(curHeadTop + 12, curDescTop + 26, p);
      typeClickSeq = 3;
    } else {
      const p = easeInOutCubic(progressBetween(t, 5550, 6450));
      descTypographyProgress = p;
      typeX = lerp(curDescLeft, curDescRight - 16, p);
      typeY = lerp(curDescTop + 22, curDescBottom - 14, p);
      typeClicking = t < 5680;
      typeClickSeq = 4;
    }
  } else {
    nameTypographyProgress = 1;
    headTypographyProgress = 1;
    descTypographyProgress = 1;
    typeDone = true;
    typeX = curDescRight - 16 - exitProgress * 30;
    typeY = curDescBottom - 14 + exitProgress * 46;
    typeClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 5 — PROFILE IMAGE (draws frame & unveils studio portrait)
  // =========================================================================
  let imgX = vw + 40;
  let imgY = image.top + 30;
  let imgClicking = false;
  let imgClickSeq = 0;
  let frameProgress = 0;
  let showImageFrame = false;
  let revealProgress = 0;
  let imageRevealing = false;
  let imageScale = 1.06;
  let imageDone = false;

  const curImgLeft = image.left + rightShiftX;
  const curImgTop = image.top + rightShiftY;
  const curImgRight = image.right + rightShiftX;
  const curImgBottom = image.bottom + rightShiftY;

  if (t < 1020) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1020));
    const pt = quadBezier(
      vw + 40,
      image.top - 20,
      curImgLeft + image.width * 0.72,
      curImgTop - 48,
      curImgLeft,
      curImgTop,
      p
    );
    imgX = pt.x;
    imgY = pt.y;
  } else if (t < 2280) {
    const p = easeInOutCubic(progressBetween(t, 1020, 2280));
    frameProgress = p;
    showImageFrame = true;
    imgX = lerp(curImgLeft, curImgRight, p);
    imgY = lerp(curImgTop, curImgBottom, p);
    imgClicking = t < 1160;
    imgClickSeq = 1;
  } else if (t < 2680) {
    frameProgress = 1;
    showImageFrame = true;
    const p = easeInOutCubic(progressBetween(t, 2280, 2680));
    const pt = quadBezier(
      curImgRight,
      curImgBottom,
      curImgRight + 32,
      curImgTop + image.height * 0.45,
      curImgLeft + image.width * 0.5,
      curImgTop + 8,
      p
    );
    imgX = pt.x;
    imgY = pt.y;
    imgClickSeq = 1;
  } else if (t < 4650) {
    frameProgress = 1;
    showImageFrame = true;
    imageRevealing = true;
    const p = easeInOutCubic(progressBetween(t, 2680, 4650));
    revealProgress = p;
    imgX =
      curImgLeft +
      image.width * 0.5 +
      Math.sin(p * Math.PI * 2.5) * (image.width * 0.16);
    imgY = lerp(curImgTop + 8, curImgBottom - 6, p);
    imgClicking = t < 2800;
    imgClickSeq = 2;
  } else if (t < 5480) {
    frameProgress = 1;
    showImageFrame = true;
    revealProgress = 1;
    const p = easeOutQuart(progressBetween(t, 4650, 5480));
    imageScale = lerp(1.06, 1.0, p);
    imgX = lerp(curImgLeft + image.width * 0.5, curImgRight, p);
    imgY = lerp(curImgBottom - 6, curImgBottom, p);
    imgClicking = t < 4780;
    imgClickSeq = 3;
  } else if (t < 5820) {
    frameProgress = 1;
    revealProgress = 1;
    imageScale = 1;
    showImageFrame = t < 5680;
    const p = easeOutQuart(progressBetween(t, 5480, 5820));
    imgX = lerp(curImgRight, curImgRight + 32, p);
    imgY = lerp(curImgBottom, curImgBottom - 18, p);
    imgClicking = t >= 5640 && t < 5760;
    imgClickSeq = t >= 5640 ? 4 : 3;
    imageDone = t >= 5680;
  } else {
    frameProgress = 1;
    revealProgress = 1;
    imageScale = 1;
    imageDone = true;
    imgX = curImgRight + 32 + exitProgress * 54;
    imgY = curImgBottom - 18 + exitProgress * 22;
    imgClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 6 — BACKGROUND EFFECTS (grid + floating particles + subtle depth)
  // =========================================================================
  let bgX = vw * 0.88;
  let bgY = vh + 36;
  let bgClicking = false;
  let bgClickSeq = 0;
  let gridProgress = 0;
  let particleProgress = 0;
  let ambientGlowProgress = 0;
  let emitterActive = false;
  let bgDone = false;

  if (t < 1080) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1080));
    const pt = quadBezier(
      vw * 0.88,
      vh + 36,
      vw * 0.72,
      vh * 0.74,
      vw * 0.14,
      vh * 0.2,
      p
    );
    bgX = pt.x;
    bgY = pt.y;
  } else if (t < 2450) {
    // Draw technical subtle grid & begin spawning particles across upper canvas
    const p = easeInOutCubic(progressBetween(t, 1080, 2450));
    gridProgress = p;
    particleProgress = p * 0.35;
    emitterActive = true;
    const pt = quadBezier(
      vw * 0.14,
      vh * 0.2,
      vw * 0.54,
      vh * 0.12,
      vw * 0.88,
      vh * 0.3,
      p
    );
    bgX = pt.x;
    bgY = pt.y;
    bgClicking = t < 1200;
    bgClickSeq = 1;
  } else if (t < 4350) {
    // Wide organic figure-S sweep distributing floating developer particles across full canvas
    gridProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 2450, 4350));
    particleProgress = 0.35 + p * 0.65;
    ambientGlowProgress = p * 0.45;
    emitterActive = true;
    const pt = quadBezier(
      vw * 0.88,
      vh * 0.3,
      vw * 0.22,
      vh * 0.56,
      vw * 0.76,
      vh * 0.82,
      p
    );
    bgX = pt.x;
    bgY = pt.y;
    bgClicking = t >= 3250 && t < 3380;
    bgClickSeq = t >= 3250 ? 2 : 1;
  } else if (t < 5650) {
    // Pull deep ambient teal/cyan depth behind the studio portrait and lower-left balance
    gridProgress = 1;
    particleProgress = 1;
    const p = easeOutQuart(progressBetween(t, 4350, 5650));
    ambientGlowProgress = 0.45 + p * 0.55;
    emitterActive = p < 0.85;
    const pt = quadBezier(
      vw * 0.76,
      vh * 0.82,
      vw * 0.5,
      vh * 0.9,
      vw * 0.18,
      vh * 0.86,
      p
    );
    bgX = pt.x;
    bgY = pt.y;
    bgClicking = t < 4480;
    bgClickSeq = 3;
  } else {
    gridProgress = 1;
    particleProgress = 1;
    ambientGlowProgress = 1;
    bgDone = true;
    bgX = vw * 0.18 - exitProgress * 44;
    bgY = vh * 0.86 + exitProgress * 50;
    bgClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 10 — FINAL STYLING (finishes portrait border glow, corner ticks & polish)
  // =========================================================================
  let finX = vw + 36;
  let finY = vh * 0.72;
  let finClicking = false;
  let finClickSeq = 0;
  let polishProgress = 0;
  let portraitGlowProgress = 0;
  let accentHighlightProgress = 0;
  let cornerAccentsProgress = 0;
  let sweepingEdge = false;
  let finDone = false;

  if (t < 1550) {
    // Enter from right-bottom and sweep outer right architectural corner
    const p = easeInOutCubic(progressBetween(t, INITIAL_DELAY_MS, 1550));
    const pt = quadBezier(
      vw + 38,
      vh * 0.76,
      vw * 0.92,
      vh * 0.55,
      vw - 44,
      vh - 44,
      p
    );
    finX = pt.x;
    finY = pt.y;
  } else if (t < 3100) {
    // Place outer viewport corner precision accents
    const p = easeInOutCubic(progressBetween(t, 1550, 3100));
    cornerAccentsProgress = p;
    const pt = quadBezier(
      vw - 44,
      vh - 44,
      vw * 0.5,
      vh - 28,
      44,
      vh - 44,
      p
    );
    finX = pt.x;
    finY = pt.y;
    finClicking = t < 1680;
    finClickSeq = 1;
  } else if (t < 4600) {
    // Glide up to the left text section to harmonize subtle color highlight accents
    cornerAccentsProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 3100, 4600));
    accentHighlightProgress = easeOutQuart(progressBetween(t, 3750, 4600));
    const pt = quadBezier(
      44,
      vh - 44,
      curNameLeft - 24,
      curDescBottom,
      curNameRight - 20,
      curNameBottom + 6,
      p
    );
    finX = pt.x;
    finY = pt.y;
    finClicking = t >= 3760 && t < 3880;
    finClickSeq = t >= 3760 ? 2 : 1;
  } else if (t < 6650) {
    // Trace around the portrait frame adding refined teal/cyan luminous border & finishing polish
    cornerAccentsProgress = 1;
    accentHighlightProgress = 1;
    sweepingEdge = true;
    const p = easeInOutCubic(progressBetween(t, 4600, 6650));
    portraitGlowProgress = easeOutQuart(progressBetween(t, 5050, 6450));
    polishProgress = p;

    if (p < 0.25) {
      const s = p / 0.25;
      finX = lerp(curNameRight - 20, curImgLeft, s);
      finY = lerp(curNameBottom + 6, curImgTop, s);
      finClickSeq = 2;
    } else if (p < 0.52) {
      const s = (p - 0.25) / 0.27;
      finX = lerp(curImgLeft, curImgRight, s);
      finY = curImgTop;
      finClicking = s < 0.14;
      finClickSeq = 3;
    } else if (p < 0.78) {
      const s = (p - 0.52) / 0.26;
      finX = curImgRight;
      finY = lerp(curImgTop, curImgBottom, s);
      finClickSeq = 3;
    } else {
      const s = (p - 0.78) / 0.22;
      finX = lerp(curImgRight, curImgLeft, s);
      finY = curImgBottom;
      finClicking = s > 0.82;
      finClickSeq = s > 0.82 ? 4 : 3;
    }
  } else {
    cornerAccentsProgress = 1;
    accentHighlightProgress = 1;
    portraitGlowProgress = 1;
    polishProgress = 1;
    sweepingEdge = false;
    finDone = true;
    finX = curImgLeft - 18 - exitProgress * 36;
    finY = curImgBottom + 22 + exitProgress * 46;
    finClickSeq = 4;
  }

  const cursors: CursorVisualState[] = [
    {
      id: 'nav',
      label: 'Navigation',
      color: '#7AA2F7',
      x: navX,
      y: navY,
      opacity: globalCursorOpacity,
      clicking: navClicking,
      clickSeq: navClickSeq,
    },
    {
      id: 'name',
      label: 'Name',
      color: '#7BD88F',
      x: nameX,
      y: nameY,
      opacity: globalCursorOpacity,
      clicking: nameClicking,
      clickSeq: nameClickSeq,
    },
    {
      id: 'aboutHeading',
      label: 'About Heading',
      color: '#56D3C4',
      x: headX,
      y: headY,
      opacity: globalCursorOpacity,
      clicking: headClicking,
      clickSeq: headClickSeq,
    },
    {
      id: 'aboutDesc',
      label: 'Description',
      color: '#E9C46A',
      x: descX,
      y: descY,
      opacity: globalCursorOpacity,
      clicking: descClicking,
      clickSeq: descClickSeq,
    },
    {
      id: 'image',
      label: 'Profile Image',
      color: '#F28482',
      x: imgX,
      y: imgY,
      opacity: globalCursorOpacity,
      clicking: imgClicking,
      clickSeq: imgClickSeq,
    },
    {
      id: 'background',
      label: 'Background FX',
      color: '#BB9AF7',
      x: bgX,
      y: bgY,
      opacity: globalCursorOpacity,
      clicking: bgClicking,
      clickSeq: bgClickSeq,
    },
    {
      id: 'navStyle',
      label: 'Nav Styling',
      color: '#F4A261',
      x: navStyleX,
      y: navStyleY,
      opacity: globalCursorOpacity,
      clicking: navStyleClicking,
      clickSeq: navStyleClickSeq,
    },
    {
      id: 'typography',
      label: 'Typography',
      color: '#F28482',
      x: typeX,
      y: typeY,
      opacity: globalCursorOpacity,
      clicking: typeClicking,
      clickSeq: typeClickSeq,
    },
    {
      id: 'layout',
      label: 'Layout',
      color: '#A3E635',
      x: layX,
      y: layY,
      opacity: globalCursorOpacity,
      clicking: layClicking,
      clickSeq: layClickSeq,
    },
    {
      id: 'finalStyle',
      label: 'Final Styling',
      color: '#E9C46A',
      x: finX,
      y: finY,
      opacity: globalCursorOpacity,
      clicking: finClicking,
      clickSeq: finClickSeq,
    },
  ];

  return {
    cursors,
    nav: {
      barLineProgress,
      visibleCount,
      activeItemTyping,
      highlightIndex,
      stylingProgress: navStylingProgress,
      styledUpTo,
      activeUnderlineProgress,
      showNavGuides,
      done: navCreateDone && navStyleDone,
    },
    name: {
      boxProgress: nameBoxProgress,
      showBox: showNameBox,
      typedChars: nameTypedChars,
      typingActive: nameTypingActive,
      typographyProgress: nameTypographyProgress,
      showTypeOverlay,
      done: nameDone && typeDone,
    },
    aboutHeading: {
      dividerProgress,
      boxProgress: headBoxProgress,
      showBox: showHeadBox,
      typedChars: headTypedChars,
      typingActive: headTypingActive,
      typographyProgress: headTypographyProgress,
      done: headDone && typeDone,
    },
    aboutDesc: {
      boxProgress: descBoxProgress,
      showBox: showDescBox,
      typedChars: descTypedChars,
      typingActive: descTypingActive,
      typographyProgress: descTypographyProgress,
      done: descDone && typeDone,
    },
    image: {
      frameProgress,
      showFrame: showImageFrame,
      revealProgress,
      revealing: imageRevealing,
      imageScale,
      frameDimensions: {
        width: Math.round(image.width * frameProgress),
        height: Math.round(image.height * frameProgress),
      },
      done: imageDone,
    },
    background: {
      gridProgress,
      particleProgress,
      ambientGlowProgress,
      emitterPos: { x: bgX, y: bgY, active: emitterActive },
      done: bgDone,
    },
    layout: {
      leftShiftX,
      leftShiftY,
      aboutGapOffset,
      rightShiftX,
      rightShiftY,
      showGridGuides,
      guideOpacity,
      activeSpacingLabel,
      done: layoutDone,
    },
    finalStyle: {
      polishProgress,
      portraitGlowProgress,
      accentHighlightProgress,
      cornerAccentsProgress,
      sweepingEdge,
      done: finDone,
    },
    allDone: false,
  };
}

export function useMultiCursorBuilder(
  anchorsRef: React.RefObject<LayoutAnchors>
): BuilderState {
  const [state, setState] = useState<BuilderState>(() => createEmptyState());
  const layoutRef = useRef<MeasuredLayout | null>(null);

  useEffect(() => {
    let frameId = 0;
    let startTime: number | null = null;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureLayout(anchorsRef.current);
      }
    };

    updateMeasurement();
    window.addEventListener('resize', updateMeasurement);

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
        updateMeasurement();
      }
      const elapsed = now - startTime;

      if (!layoutRef.current && anchorsRef.current) {
        layoutRef.current = measureLayout(anchorsRef.current);
      }

      if (layoutRef.current) {
        const nextState = evaluateTimeline(elapsed, layoutRef.current);
        setState(nextState);
        if (nextState.allDone) {
          return;
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateMeasurement);
    };
  }, [anchorsRef]);

  return state;
}
