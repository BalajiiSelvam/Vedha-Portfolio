import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CodingProfilesAnchors,
  CodingProfilesBuilderState,
  CodingProfilesCursorState,
  ProfileItemBuildState,
  StrengthItemBuildState,
} from '../types/codingProfiles';

const HEADING_TEXT = 'Coding Profiles';
const INITIAL_EMPTY_BEAT_MS = 340;
const EXIT_START_MS = 6850;
const EXIT_DURATION_MS = 540;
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

interface RelRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface MeasuredCodingProfiles {
  sw: number;
  sh: number;
  heading: RelRect;
  profiles: [RelRect, RelRect, RelRect];
  strengths: [RelRect, RelRect, RelRect];
}

function relRectOf(
  el: HTMLElement | null,
  originLeft: number,
  originTop: number,
  fallback: RelRect
): RelRect {
  if (!el) return fallback;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return fallback;
  return {
    left: r.left - originLeft,
    top: r.top - originTop,
    right: r.right - originLeft,
    bottom: r.bottom - originTop,
    width: r.width,
    height: r.height,
  };
}

function measureCodingProfiles(
  anchors: CodingProfilesAnchors
): MeasuredCodingProfiles {
  const secRect = anchors.section?.getBoundingClientRect();
  const originLeft = secRect?.left ?? 0;
  const originTop = secRect?.top ?? 0;
  const sw = secRect?.width || window.innerWidth || 1440;
  const sh = secRect?.height || window.innerHeight || 960;

  const containerW = Math.min(1060, sw - 96);
  const leftEdge = (sw - containerW) / 2;
  const leftW = containerW * 0.68;
  const rightX = leftEdge + leftW + 28;
  const rightW = containerW - leftW - 28;

  const heading = relRectOf(anchors.heading, originLeft, originTop, {
    left: sw * 0.5 - 160,
    top: 64,
    right: sw * 0.5 + 160,
    bottom: 124,
    width: 320,
    height: 60,
  });

  const profiles = [0, 1, 2].map((idx) =>
    relRectOf(anchors.profiles[idx], originLeft, originTop, {
      left: leftEdge,
      top: 175 + idx * 144,
      right: leftEdge + leftW,
      bottom: 175 + idx * 144 + 124,
      width: leftW,
      height: 124,
    })
  ) as [RelRect, RelRect, RelRect];

  const strengths = [0, 1, 2].map((idx) =>
    relRectOf(anchors.strengths[idx], originLeft, originTop, {
      left: rightX,
      top: 175 + idx * 144,
      right: rightX + rightW,
      bottom: 175 + idx * 144 + 124,
      width: rightW,
      height: 124,
    })
  ) as [RelRect, RelRect, RelRect];

  return { sw, sh, heading, profiles, strengths };
}

function createEmptyProfile(): ProfileItemBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    titleProgress: 0,
    titleTyping: false,
    logoProgress: 0,
    linkProgress: 0,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createEmptyStrength(): StrengthItemBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    imageProgress: 0,
    titleProgress: 0,
    titleTyping: false,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createIdleState(): CodingProfilesBuilderState {
  return {
    status: 'idle',
    cursors: [],
    heading: {
      boxProgress: 0,
      showBox: false,
      typedChars: 0,
      typingActive: false,
      styled: false,
    },
    profiles: [createEmptyProfile(), createEmptyProfile(), createEmptyProfile()],
    strengths: [
      createEmptyStrength(),
      createEmptyStrength(),
      createEmptyStrength(),
    ],
    layoutGuides: {
      visible: false,
      opacity: 0,
      splitX: 0,
      label: null,
    },
    sectionRefineProgress: 0,
    allDone: false,
  };
}

function createCompletedState(): CodingProfilesBuilderState {
  const doneProfile = (): ProfileItemBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    titleProgress: 1,
    titleTyping: false,
    logoProgress: 1,
    linkProgress: 1,
    refineProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 700, height: 124 },
  });

  const doneStrength = (): StrengthItemBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    imageProgress: 1,
    titleProgress: 1,
    titleTyping: false,
    refineProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 300, height: 124 },
  });

  return {
    status: 'done',
    cursors: [],
    heading: {
      boxProgress: 1,
      showBox: false,
      typedChars: HEADING_TEXT.length,
      typingActive: false,
      styled: true,
    },
    profiles: [doneProfile(), doneProfile(), doneProfile()],
    strengths: [doneStrength(), doneStrength(), doneStrength()],
    layoutGuides: {
      visible: false,
      opacity: 0,
      splitX: 0,
      label: null,
    },
    sectionRefineProgress: 1,
    allDone: true,
  };
}

function evaluateTimeline(
  t: number,
  m: MeasuredCodingProfiles
): CodingProfilesBuilderState {
  if (t < INITIAL_EMPTY_BEAT_MS) {
    return {
      ...createIdleState(),
      status: 'building',
    };
  }
  if (t >= TOTAL_DURATION_MS) {
    return createCompletedState();
  }

  const entryOpacity = easeOutQuart(
    progressBetween(t, INITIAL_EMPTY_BEAT_MS, INITIAL_EMPTY_BEAT_MS + 250)
  );
  const exitProgress = easeInOutCubic(
    progressBetween(t, EXIT_START_MS, EXIT_START_MS + EXIT_DURATION_MS)
  );
  const cursorOpacity = entryOpacity * (1 - exitProgress);

  const { sw, sh, heading, profiles, strengths } = m;
  const splitX = (profiles[0].right + strengths[0].left) / 2;

  // =========================================================================
  // CURSOR 10 — FINAL 70:30 SPLIT STYLING & VERTICAL ALIGNMENT
  // =========================================================================
  const initProfOff: [number, number][] = [
    [-16, 10],
    [-14, -8],
    [-16, 10],
  ];
  const initStrOff: [number, number][] = [
    [16, -8],
    [14, 10],
    [16, -8],
  ];

  const pOffX = initProfOff.map(([x]) => x);
  const pOffY = initProfOff.map(([, y]) => y);
  const sOffX = initStrOff.map(([x]) => x);
  const sOffY = initStrOff.map(([, y]) => y);
  const pRef = [0, 0, 0];
  const sRef = [0, 0, 0];

  let finX = sw * 0.72;
  let finY = sh + 36;
  let finClicking = false;
  let finClickSeq = 0;
  let showGuides = false;
  let guideOpacity = 0;
  let guideLabel: string | null = null;
  let sectionRefineProgress = 0;

  if (t < 1500) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1500));
    const pt = quadBezier(
      sw * 0.72,
      sh + 36,
      splitX + 40,
      sh * 0.62,
      splitX,
      profiles[0].top - 10,
      p
    );
    finX = pt.x;
    finY = pt.y;
  } else if (t < 2850) {
    // Pull the 70:30 split guide straight down between Left (70%) and Right (30%)
    const p = easeInOutCubic(progressBetween(t, 1500, 2850));
    showGuides = true;
    guideOpacity = Math.min(1, p * 1.4);
    sectionRefineProgress = p * 0.3;
    finX = splitX;
    finY = lerp(profiles[0].top - 8, profiles[2].bottom + 8, p);
    guideLabel = 'split: 70% / 30%';
    finClicking = t < 1630;
    finClickSeq = 1;
  } else if (t < 6580) {
    showGuides = t < 6380;
    guideOpacity = t < 6060 ? 1 : 1 - progressBetween(t, 6060, 6380);
    const sweepP = progressBetween(t, 2850, 6580);
    sectionRefineProgress = 0.3 + sweepP * 0.7;

    const rowWindows: [number, number][] = [
      [2850, 4080],
      [4080, 5320],
      [5320, 6580],
    ];
    const rowLabels = ['align: row-01', 'align: row-02', 'balance: finalized'];

    rowWindows.forEach(([start, end], idx) => {
      const rp = easeOutQuart(progressBetween(t, start, end));
      pOffX[idx] = lerp(initProfOff[idx][0], 0, rp);
      pOffY[idx] = lerp(initProfOff[idx][1], 0, rp);
      sOffX[idx] = lerp(initStrOff[idx][0], 0, rp);
      sOffY[idx] = lerp(initStrOff[idx][1], 0, rp);
      pRef[idx] = rp;
      sRef[idx] = rp;

      if (t >= start && t < end) {
        finX = lerp(profiles[idx].left, strengths[idx].right, rp);
        finY = lerp(profiles[idx].bottom, strengths[idx].bottom, rp);
        guideLabel = t < 6280 ? rowLabels[idx] : null;
        finClicking = t < start + 130 || (idx === 2 && t >= 6440);
        finClickSeq = idx + 2;
      }
    });
  } else {
    for (let i = 0; i < 3; i++) {
      pOffX[i] = 0;
      pOffY[i] = 0;
      sOffX[i] = 0;
      sOffY[i] = 0;
      pRef[i] = 1;
      sRef[i] = 1;
    }
    sectionRefineProgress = 1;
    showGuides = false;
    guideOpacity = 0;
    guideLabel = null;
    finX = strengths[2].right + 14 + exitProgress * 46;
    finY = strengths[2].bottom + 14 + exitProgress * 42;
    finClickSeq = 5;
  }

  // =========================================================================
  // CURSOR 1 — SECTION HEADING ("Coding Profiles")
  // =========================================================================
  let hX = sw * 0.5;
  let hY = -36;
  let hClicking = false;
  let hClickSeq = 0;
  let headBoxProgress = 0;
  let showHeadBox = false;
  let headTypedChars = 0;
  let headTyping = false;
  let headStyled = false;

  if (t < 960) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 960));
    const pt = quadBezier(
      sw * 0.36,
      -34,
      heading.left - 34,
      heading.top * 0.6,
      heading.left,
      heading.top,
      p
    );
    hX = pt.x;
    hY = pt.y;
  } else if (t < 1720) {
    const p = easeInOutCubic(progressBetween(t, 960, 1720));
    headBoxProgress = p;
    showHeadBox = true;
    hX = lerp(heading.left, heading.right, p);
    hY = lerp(heading.top, heading.bottom, p);
    hClicking = t < 1090;
    hClickSeq = 1;
  } else if (t < 3420) {
    headBoxProgress = 1;
    showHeadBox = true;
    headTyping = true;
    const p = progressBetween(t, 1720, 3420);
    headTypedChars = Math.min(
      HEADING_TEXT.length,
      Math.floor(p * HEADING_TEXT.length) + 1
    );
    hX = lerp(
      heading.left + 8,
      heading.right - 6,
      headTypedChars / HEADING_TEXT.length
    );
    hY = heading.top + heading.height * 0.54;
    hClicking = t < 1840;
    hClickSeq = 2;
  } else {
    headBoxProgress = 1;
    headTypedChars = HEADING_TEXT.length;
    headStyled = t >= 3540;
    showHeadBox = t < 3720;
    const restP = easeOutQuart(progressBetween(t, 3420, 3940));
    hX = lerp(heading.right - 6, heading.right + 30, restP) + exitProgress * 36;
    hY =
      lerp(heading.top + heading.height * 0.54, heading.top - 14, restP) -
      exitProgress * 46;
    hClicking = t >= 3660 && t < 3780;
    hClickSeq = t >= 3660 ? 3 : 2;
  }

  // =========================================================================
  // CURSORS 2, 3, 4 — LEFT 70% CODING PROFILES (LeetCode, Codeforces, CodeChef)
  // =========================================================================
  const profCfgs = [
    {
      entryX: -36,
      entryY: profiles[0].top - 30,
      arcX: profiles[0].left * 0.45,
      arcY: profiles[0].top - 22,
      arrive: 960,
      dragEnd: 2140,
      titleEnd: 3920,
      exitDx: -50,
      exitDy: -28,
    },
    {
      entryX: -36,
      entryY: profiles[1].top + 26,
      arcX: profiles[1].left * 0.4,
      arcY: profiles[1].top - 18,
      arrive: 1080,
      dragEnd: 2300,
      titleEnd: 4100,
      exitDx: -48,
      exitDy: 10,
    },
    {
      entryX: -36,
      entryY: sh * 0.9,
      arcX: profiles[2].left * 0.48,
      arcY: profiles[2].bottom + 24,
      arrive: 1180,
      dragEnd: 2440,
      titleEnd: 4280,
      exitDx: -46,
      exitDy: 42,
    },
  ];

  const profResults = profiles.map((rect, idx) => {
    const cfg = profCfgs[idx];
    const left = rect.left + pOffX[idx];
    const top = rect.top + pOffY[idx];
    const right = rect.right + pOffX[idx];
    const bottom = rect.bottom + pOffY[idx];

    let x = cfg.entryX;
    let y = cfg.entryY;
    let clicking = false;
    let clickSeq = 0;
    let frameProgress = 0;
    let showFrame = false;
    let surfaceOpacity = 0;
    let titleProgress = 0;
    let titleTyping = false;

    if (t < cfg.arrive) {
      const p = easeInOutCubic(
        progressBetween(t, INITIAL_EMPTY_BEAT_MS, cfg.arrive)
      );
      const pt = quadBezier(
        cfg.entryX,
        cfg.entryY,
        cfg.arcX,
        cfg.arcY,
        left,
        top,
        p
      );
      x = pt.x;
      y = pt.y;
    } else if (t < cfg.dragEnd) {
      const p = easeInOutCubic(progressBetween(t, cfg.arrive, cfg.dragEnd));
      frameProgress = p;
      showFrame = true;
      surfaceOpacity = Math.max(0, (p - 0.35) / 0.65);
      x = lerp(left, right, p);
      y = lerp(top, bottom, p);
      clicking = t < cfg.arrive + 130;
      clickSeq = 1;
    } else if (t < cfg.titleEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      showFrame = t < cfg.dragEnd + 340;
      titleTyping = true;
      const p = progressBetween(t, cfg.dragEnd, cfg.titleEnd);
      titleProgress = p;
      x = lerp(left + 114, left + 310, p);
      y = top + rect.height * 0.46;
      clicking = t < cfg.dragEnd + 120;
      clickSeq = 2;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      titleProgress = 1;
      const restP = easeOutQuart(
        progressBetween(t, cfg.titleEnd, cfg.titleEnd + 360)
      );
      x = lerp(left + 310, left - 18, restP) + exitProgress * cfg.exitDx;
      y =
        lerp(top + rect.height * 0.46, top + 16, restP) +
        exitProgress * cfg.exitDy;
      clickSeq = 2;
    }

    return {
      x,
      y,
      clicking,
      clickSeq,
      frameProgress,
      showFrame,
      surfaceOpacity,
      titleProgress,
      titleTyping,
    };
  });

  // =========================================================================
  // CURSOR 5 — OFFICIAL PLATFORM LOGOS (places LeetCode, Codeforces, CodeChef)
  // =========================================================================
  const logoProgress = [0, 0, 0];
  let logoX = profiles[0].left + 60;
  let logoY = -36;
  let logoClicking = false;
  let logoClickSeq = 0;

  const logoStart = 2220;
  const logoEnd = 5680;

  if (t < logoStart) {
    const p = easeInOutCubic(
      progressBetween(t, INITIAL_EMPTY_BEAT_MS, logoStart)
    );
    const pt = quadBezier(
      sw * 0.2,
      -34,
      profiles[0].left + 20,
      profiles[0].top * 0.6,
      profiles[0].left + 58,
      profiles[0].top + profiles[0].height * 0.5,
      p
    );
    logoX = pt.x;
    logoY = pt.y;
  } else if (t < logoEnd) {
    const totalP = progressBetween(t, logoStart, logoEnd);
    const segFloat = totalP * 3;
    const segIdx = Math.min(2, Math.floor(segFloat));
    const segP = clamp01(segFloat - segIdx);

    for (let i = 0; i < 3; i++) {
      if (i < segIdx) logoProgress[i] = 1;
      else if (i === segIdx) logoProgress[i] = easeOutQuart(segP);
    }

    const r = profiles[segIdx];
    logoX = r.left + pOffX[segIdx] + 58 + Math.sin(segP * Math.PI) * 14;
    logoY = r.top + pOffY[segIdx] + r.height * 0.5;
    logoClicking = segP < 0.24;
    logoClickSeq = segIdx + 1;
  } else {
    logoProgress[0] = 1;
    logoProgress[1] = 1;
    logoProgress[2] = 1;
    const r = profiles[2];
    const restP = easeOutQuart(progressBetween(t, logoEnd, logoEnd + 360));
    logoX = lerp(r.left + 58, r.left - 12, restP) - exitProgress * 46;
    logoY = lerp(r.top + r.height * 0.5, r.bottom + 14, restP) + exitProgress * 36;
    logoClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 6 — CLICKABLE PROFILE LINKS (wires up all 3 external links)
  // =========================================================================
  const linkProgress = [0, 0, 0];
  let linkX = profiles[0].right - 84;
  let linkY = sh + 36;
  let linkClicking = false;
  let linkClickSeq = 0;

  const linkStart = 2680;
  const linkEnd = 6120;

  if (t < linkStart) {
    const p = easeInOutCubic(
      progressBetween(t, INITIAL_EMPTY_BEAT_MS, linkStart)
    );
    const pt = quadBezier(
      sw * 0.56,
      sh + 36,
      profiles[0].right - 40,
      sh * 0.6,
      profiles[0].right - 92,
      profiles[0].top + profiles[0].height * 0.5,
      p
    );
    linkX = pt.x;
    linkY = pt.y;
  } else if (t < linkEnd) {
    const totalP = progressBetween(t, linkStart, linkEnd);
    const segFloat = totalP * 3;
    const segIdx = Math.min(2, Math.floor(segFloat));
    const segP = clamp01(segFloat - segIdx);

    for (let i = 0; i < 3; i++) {
      if (i < segIdx) linkProgress[i] = 1;
      else if (i === segIdx) linkProgress[i] = easeOutQuart(segP);
    }

    const r = profiles[segIdx];
    linkX = lerp(r.right + pOffX[segIdx] - 130, r.right + pOffX[segIdx] - 46, segP);
    linkY = r.top + pOffY[segIdx] + r.height * 0.5;
    linkClicking = segP < 0.24;
    linkClickSeq = segIdx + 1;
  } else {
    linkProgress[0] = 1;
    linkProgress[1] = 1;
    linkProgress[2] = 1;
    const r = profiles[2];
    const restP = easeOutQuart(progressBetween(t, linkEnd, linkEnd + 360));
    linkX = lerp(r.right - 46, r.right - 16, restP) + exitProgress * 24;
    linkY = lerp(r.top + r.height * 0.5, r.bottom + 18, restP) + exitProgress * 44;
    linkClickSeq = 3;
  }

  // =========================================================================
  // CURSORS 7, 8, 9 — RIGHT 30% PERSONAL STRENGTHS (Image + Phrase)
  // =========================================================================
  const strCfgs = [
    {
      entryX: sw + 36,
      entryY: strengths[0].top - 26,
      arcX: strengths[0].right + 12,
      arcY: strengths[0].top - 30,
      arrive: 1020,
      dragEnd: 2220,
      imgEnd: 3780,
      titleEnd: 5420,
      exitDx: 50,
      exitDy: -28,
    },
    {
      entryX: sw + 36,
      entryY: strengths[1].top + 28,
      arcX: strengths[1].right + 16,
      arcY: strengths[1].top - 14,
      arrive: 1120,
      dragEnd: 2360,
      imgEnd: 3940,
      titleEnd: 5620,
      exitDx: 48,
      exitDy: 10,
    },
    {
      entryX: sw + 36,
      entryY: sh * 0.9,
      arcX: strengths[2].right + 14,
      arcY: strengths[2].bottom + 24,
      arrive: 1220,
      dragEnd: 2500,
      imgEnd: 4120,
      titleEnd: 5820,
      exitDx: 48,
      exitDy: 40,
    },
  ];

  const strResults = strengths.map((rect, idx) => {
    const cfg = strCfgs[idx];
    const left = rect.left + sOffX[idx];
    const top = rect.top + sOffY[idx];
    const right = rect.right + sOffX[idx];
    const bottom = rect.bottom + sOffY[idx];

    let x = cfg.entryX;
    let y = cfg.entryY;
    let clicking = false;
    let clickSeq = 0;
    let frameProgress = 0;
    let showFrame = false;
    let surfaceOpacity = 0;
    let imageProgress = 0;
    let titleProgress = 0;
    let titleTyping = false;

    if (t < cfg.arrive) {
      const p = easeInOutCubic(
        progressBetween(t, INITIAL_EMPTY_BEAT_MS, cfg.arrive)
      );
      const pt = quadBezier(
        cfg.entryX,
        cfg.entryY,
        cfg.arcX,
        cfg.arcY,
        left,
        top,
        p
      );
      x = pt.x;
      y = pt.y;
    } else if (t < cfg.dragEnd) {
      const p = easeInOutCubic(progressBetween(t, cfg.arrive, cfg.dragEnd));
      frameProgress = p;
      showFrame = true;
      surfaceOpacity = Math.max(0, (p - 0.35) / 0.65);
      x = lerp(left, right, p);
      y = lerp(top, bottom, p);
      clicking = t < cfg.arrive + 130;
      clickSeq = 1;
    } else if (t < cfg.imgEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      showFrame = t < cfg.dragEnd + 320;
      const p = easeOutQuart(progressBetween(t, cfg.dragEnd, cfg.imgEnd));
      imageProgress = p;
      x = lerp(left + 20, left + 82, p);
      y = top + rect.height * 0.5;
      clicking = t < cfg.dragEnd + 130;
      clickSeq = 2;
    } else if (t < cfg.titleEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      imageProgress = 1;
      titleTyping = true;
      const p = progressBetween(t, cfg.imgEnd, cfg.titleEnd);
      titleProgress = p;
      x = lerp(left + 106, right - 24, p);
      y = top + rect.height * 0.52;
      clicking = t < cfg.imgEnd + 120;
      clickSeq = 3;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      imageProgress = 1;
      titleProgress = 1;
      const restP = easeOutQuart(
        progressBetween(t, cfg.titleEnd, cfg.titleEnd + 360)
      );
      x = lerp(right - 24, right + 14, restP) + exitProgress * cfg.exitDx;
      y =
        lerp(top + rect.height * 0.52, top + 14, restP) +
        exitProgress * cfg.exitDy;
      clickSeq = 3;
    }

    return {
      x,
      y,
      clicking,
      clickSeq,
      frameProgress,
      showFrame,
      surfaceOpacity,
      imageProgress,
      titleProgress,
      titleTyping,
    };
  });

  const cursors: CodingProfilesCursorState[] = [
    {
      id: 'cpHeading',
      label: 'Heading',
      color: '#7AA2F7',
      x: hX,
      y: hY,
      opacity: cursorOpacity,
      clicking: hClicking,
      clickSeq: hClickSeq,
    },
    {
      id: 'pLeetcode',
      label: 'LeetCode',
      color: '#FFA116',
      x: profResults[0].x,
      y: profResults[0].y,
      opacity: cursorOpacity,
      clicking: profResults[0].clicking,
      clickSeq: profResults[0].clickSeq,
    },
    {
      id: 'pCodeforces',
      label: 'Codeforces',
      color: '#1F8ACB',
      x: profResults[1].x,
      y: profResults[1].y,
      opacity: cursorOpacity,
      clicking: profResults[1].clicking,
      clickSeq: profResults[1].clickSeq,
    },
    {
      id: 'pCodechef',
      label: 'CodeChef',
      color: '#C58B59',
      x: profResults[2].x,
      y: profResults[2].y,
      opacity: cursorOpacity,
      clicking: profResults[2].clicking,
      clickSeq: profResults[2].clickSeq,
    },
    {
      id: 'cpLogos',
      label: 'Brand Logos',
      color: '#E9C46A',
      x: logoX,
      y: logoY,
      opacity: cursorOpacity,
      clicking: logoClicking,
      clickSeq: logoClickSeq,
    },
    {
      id: 'cpLinks',
      label: 'Profile Links',
      color: '#7BD88F',
      x: linkX,
      y: linkY,
      opacity: cursorOpacity,
      clicking: linkClicking,
      clickSeq: linkClickSeq,
    },
    {
      id: 'sProblem',
      label: 'Problem Solving',
      color: '#7BD88F',
      x: strResults[0].x,
      y: strResults[0].y,
      opacity: cursorOpacity,
      clicking: strResults[0].clicking,
      clickSeq: strResults[0].clickSeq,
    },
    {
      id: 'sDesign',
      label: 'Design Thinking',
      color: '#F4A261',
      x: strResults[1].x,
      y: strResults[1].y,
      opacity: cursorOpacity,
      clicking: strResults[1].clicking,
      clickSeq: strResults[1].clickSeq,
    },
    {
      id: 'sCritical',
      label: 'Critical Thinking',
      color: '#56D3C4',
      x: strResults[2].x,
      y: strResults[2].y,
      opacity: cursorOpacity,
      clicking: strResults[2].clicking,
      clickSeq: strResults[2].clickSeq,
    },
    {
      id: 'cpFinal',
      label: 'Final Styling',
      color: '#F28482',
      x: finX,
      y: finY,
      opacity: cursorOpacity,
      clicking: finClicking,
      clickSeq: finClickSeq,
    },
  ];

  const profileStates = profResults.map((res, idx): ProfileItemBuildState => ({
    frameProgress: res.frameProgress,
    showFrame: res.showFrame,
    surfaceOpacity: res.surfaceOpacity,
    titleProgress: res.titleProgress,
    titleTyping: res.titleTyping,
    logoProgress: logoProgress[idx],
    linkProgress: linkProgress[idx],
    refineProgress: pRef[idx],
    offsetX: pOffX[idx],
    offsetY: pOffY[idx],
    frameDimensions: {
      width: Math.round(profiles[idx].width * res.frameProgress),
      height: Math.round(profiles[idx].height * res.frameProgress),
    },
  })) as [ProfileItemBuildState, ProfileItemBuildState, ProfileItemBuildState];

  const strengthStates = strResults.map((res, idx): StrengthItemBuildState => ({
    frameProgress: res.frameProgress,
    showFrame: res.showFrame,
    surfaceOpacity: res.surfaceOpacity,
    imageProgress: res.imageProgress,
    titleProgress: res.titleProgress,
    titleTyping: res.titleTyping,
    refineProgress: sRef[idx],
    offsetX: sOffX[idx],
    offsetY: sOffY[idx],
    frameDimensions: {
      width: Math.round(strengths[idx].width * res.frameProgress),
      height: Math.round(strengths[idx].height * res.frameProgress),
    },
  })) as [StrengthItemBuildState, StrengthItemBuildState, StrengthItemBuildState];

  return {
    status: 'building',
    cursors,
    heading: {
      boxProgress: headBoxProgress,
      showBox: showHeadBox,
      typedChars: headTypedChars,
      typingActive: headTyping,
      styled: headStyled,
    },
    profiles: profileStates,
    strengths: strengthStates,
    layoutGuides: {
      visible: showGuides,
      opacity: guideOpacity,
      splitX,
      label: guideLabel,
    },
    sectionRefineProgress,
    allDone: false,
  };
}

export function useCodingProfilesBuilder(
  anchorsRef: React.RefObject<CodingProfilesAnchors>
): {
  state: CodingProfilesBuilderState;
  triggerBuild: () => void;
} {
  const [state, setState] = useState<CodingProfilesBuilderState>(() =>
    createIdleState()
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const layoutRef = useRef<MeasuredCodingProfiles | null>(null);

  const triggerBuild = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureCodingProfiles(anchorsRef.current);
      }
    };

    updateMeasurement();
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
        updateMeasurement();
      }
      const elapsed = now - startTime;

      if (!layoutRef.current && anchorsRef.current) {
        layoutRef.current = measureCodingProfiles(anchorsRef.current);
      }

      if (layoutRef.current) {
        const next = evaluateTimeline(elapsed, layoutRef.current);
        setState(next);
        if (next.allDone) {
          return;
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [anchorsRef]);

  useEffect(() => {
    const onResize = () => {
      if (startedRef.current && anchorsRef.current) {
        layoutRef.current = measureCodingProfiles(anchorsRef.current);
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [anchorsRef]);

  return { state, triggerBuild };
}
