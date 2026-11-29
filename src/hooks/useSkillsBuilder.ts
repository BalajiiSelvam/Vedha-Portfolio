import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SkillCategoryBuildState,
  SkillsAnchors,
  SkillsBuilderState,
  SkillsCursorState,
} from '../types/skills';

const HEADING_TEXT = 'My Technical Skills';
const INITIAL_EMPTY_BEAT_MS = 340;
const EXIT_START_MS = 6900;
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

interface MeasuredSkills {
  sw: number;
  sh: number;
  heading: RelRect;
  categories: [RelRect, RelRect, RelRect, RelRect, RelRect, RelRect];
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

function measureSkills(anchors: SkillsAnchors): MeasuredSkills {
  const secRect = anchors.section?.getBoundingClientRect();
  const originLeft = secRect?.left ?? 0;
  const originTop = secRect?.top ?? 0;
  const sw = secRect?.width || window.innerWidth || 1440;
  const sh = secRect?.height || window.innerHeight || 960;

  const containerW = Math.min(1060, sw - 96);
  const leftEdge = (sw - containerW) / 2;

  const heading = relRectOf(anchors.heading, originLeft, originTop, {
    left: sw * 0.5 - 190,
    top: 64,
    right: sw * 0.5 + 190,
    bottom: 126,
    width: 380,
    height: 62,
  });

  const fallbackCats: RelRect[] = [
    {
      left: leftEdge,
      top: 170,
      right: leftEdge + containerW * 0.41,
      bottom: 350,
      width: containerW * 0.41,
      height: 180,
    },
    {
      left: leftEdge + containerW * 0.43,
      top: 170,
      right: leftEdge + containerW,
      bottom: 350,
      width: containerW * 0.57,
      height: 180,
    },
    {
      left: leftEdge,
      top: 374,
      right: leftEdge + containerW * 0.32,
      bottom: 554,
      width: containerW * 0.32,
      height: 180,
    },
    {
      left: leftEdge + containerW * 0.34,
      top: 374,
      right: leftEdge + containerW,
      bottom: 554,
      width: containerW * 0.66,
      height: 180,
    },
    {
      left: leftEdge,
      top: 578,
      right: leftEdge + containerW * 0.66,
      bottom: 758,
      width: containerW * 0.66,
      height: 180,
    },
    {
      left: leftEdge + containerW * 0.68,
      top: 578,
      right: leftEdge + containerW,
      bottom: 758,
      width: containerW * 0.32,
      height: 180,
    },
  ];

  const categories = [0, 1, 2, 3, 4, 5].map((idx) =>
    relRectOf(anchors.categories[idx], originLeft, originTop, fallbackCats[idx])
  ) as [RelRect, RelRect, RelRect, RelRect, RelRect, RelRect];

  return { sw, sh, heading, categories };
}

function createEmptyCategory(): SkillCategoryBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    titleProgress: 0,
    titleTyping: false,
    logoProgress: 0,
    labelProgress: 0,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createIdleState(): SkillsBuilderState {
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
    categories: [
      createEmptyCategory(),
      createEmptyCategory(),
      createEmptyCategory(),
      createEmptyCategory(),
      createEmptyCategory(),
      createEmptyCategory(),
    ],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 0,
    allDone: false,
  };
}

function createCompletedState(): SkillsBuilderState {
  const doneCat = (): SkillCategoryBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    titleProgress: 1,
    titleTyping: false,
    logoProgress: 1,
    labelProgress: 1,
    refineProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 420, height: 180 },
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
    categories: [
      doneCat(),
      doneCat(),
      doneCat(),
      doneCat(),
      doneCat(),
      doneCat(),
    ],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 1,
    allDone: true,
  };
}

function evaluateSkillsTimeline(
  t: number,
  m: MeasuredSkills
): SkillsBuilderState {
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

  const { sw, sh, heading, categories } = m;

  // =========================================================================
  // CURSOR 10 — FINAL STYLING & LAYOUT REFINEMENT (drives live grid snapping)
  // =========================================================================
  const initOffsets: [number, number][] = [
    [-14, 10],
    [14, -8],
    [-12, 12],
    [14, 10],
    [-14, -8],
    [12, 12],
  ];

  const offX = initOffsets.map(([ox]) => ox);
  const offY = initOffsets.map(([, oy]) => oy);
  const refProg = [0, 0, 0, 0, 0, 0];

  let finX = sw * 0.9;
  let finY = sh + 36;
  let finClicking = false;
  let finClickSeq = 0;
  let showGuides = false;
  let guideOpacity = 0;
  let guideLabel: string | null = null;
  let sectionRefineProgress = 0;

  if (t < 1560) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1560));
    const pt = quadBezier(
      sw * 0.92,
      sh + 36,
      sw * 0.96,
      sh * 0.52,
      categories[0].left - 16,
      categories[0].top,
      p
    );
    finX = pt.x;
    finY = pt.y;
  } else if (t < 2760) {
    const p = easeInOutCubic(progressBetween(t, 1560, 2760));
    showGuides = true;
    guideOpacity = Math.min(1, p * 1.35);
    sectionRefineProgress = p * 0.25;
    finX = categories[0].left - 14;
    finY = lerp(categories[0].top, categories[5].bottom, p);
    finClicking = t < 1680;
    finClickSeq = 1;
  } else if (t < 6620) {
    showGuides = t < 6420;
    guideOpacity = t < 6120 ? 1 : 1 - progressBetween(t, 6120, 6420);
    const sweepP = progressBetween(t, 2760, 6620);
    sectionRefineProgress = 0.25 + sweepP * 0.75;

    // Snap & refine 3 rows progressively (2 categories per row)
    const rowWindows: [number, number][] = [
      [2760, 4040],
      [4040, 5320],
      [5320, 6620],
    ];
    const rowLabels = ['grid: row-01', 'grid: row-02', 'spacing: finalized'];

    rowWindows.forEach(([start, end], rowIdx) => {
      const rp = easeOutQuart(progressBetween(t, start, end));
      const cA = rowIdx * 2;
      const cB = rowIdx * 2 + 1;
      offX[cA] = lerp(initOffsets[cA][0], 0, rp);
      offY[cA] = lerp(initOffsets[cA][1], 0, rp);
      offX[cB] = lerp(initOffsets[cB][0], 0, rp);
      offY[cB] = lerp(initOffsets[cB][1], 0, rp);
      refProg[cA] = rp;
      refProg[cB] = rp;

      if (t >= start && t < end) {
        const leftCat = categories[cA];
        const rightCat = categories[cB];
        finX = lerp(leftCat.left, rightCat.right, rp);
        finY = lerp(leftCat.bottom, rightCat.bottom, rp);
        guideLabel = t < 6320 ? rowLabels[rowIdx] : null;
        finClicking = t < start + 130 || (rowIdx === 2 && t >= 6460);
        finClickSeq = rowIdx + 2;
      }
    });
  } else {
    for (let i = 0; i < 6; i++) {
      offX[i] = 0;
      offY[i] = 0;
      refProg[i] = 1;
    }
    sectionRefineProgress = 1;
    showGuides = false;
    guideOpacity = 0;
    guideLabel = null;
    finX = categories[5].right + 14 + exitProgress * 48;
    finY = categories[5].bottom + 12 + exitProgress * 44;
    finClickSeq = 5;
  }

  // =========================================================================
  // CURSOR 1 — MAIN HEADING ("My Technical Skills")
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
  } else if (t < 1740) {
    const p = easeInOutCubic(progressBetween(t, 960, 1740));
    headBoxProgress = p;
    showHeadBox = true;
    hX = lerp(heading.left, heading.right, p);
    hY = lerp(heading.top, heading.bottom, p);
    hClicking = t < 1090;
    hClickSeq = 1;
  } else if (t < 3540) {
    headBoxProgress = 1;
    showHeadBox = true;
    headTyping = true;
    const p = progressBetween(t, 1740, 3540);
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
    hClicking = t < 1860;
    hClickSeq = 2;
  } else {
    headBoxProgress = 1;
    headTypedChars = HEADING_TEXT.length;
    headStyled = t >= 3640;
    showHeadBox = t < 3820;
    const restP = easeOutQuart(progressBetween(t, 3540, 4060));
    hX = lerp(heading.right - 6, heading.right + 30, restP) + exitProgress * 36;
    hY =
      lerp(heading.top + heading.height * 0.54, heading.top - 14, restP) -
      exitProgress * 46;
    hClicking = t >= 3760 && t < 3880;
    hClickSeq = t >= 3760 ? 3 : 2;
  }

  // =========================================================================
  // CURSORS 2–7 — ONE DEDICATED CREATOR PER SKILL CATEGORY (01..06)
  // =========================================================================
  interface CategoryCursorCfg {
    entryX: number;
    entryY: number;
    arcX: number;
    arcY: number;
    arrive: number;
    dragEnd: number;
    titleEnd: number;
    exitDx: number;
    exitDy: number;
  }

  const catConfigs: CategoryCursorCfg[] = [
    // 01 Programming Languages
    {
      entryX: -36,
      entryY: categories[0].top - 30,
      arcX: categories[0].left * 0.45,
      arcY: categories[0].top - 28,
      arrive: 960,
      dragEnd: 2140,
      titleEnd: 3820,
      exitDx: -50,
      exitDy: -30,
    },
    // 02 Web Development
    {
      entryX: sw + 36,
      entryY: categories[1].top - 26,
      arcX: categories[1].right + 12,
      arcY: categories[1].top - 34,
      arrive: 1040,
      dragEnd: 2240,
      titleEnd: 3960,
      exitDx: 48,
      exitDy: -28,
    },
    // 03 Database
    {
      entryX: -36,
      entryY: categories[2].top + 28,
      arcX: categories[2].left * 0.4,
      arcY: categories[2].top - 18,
      arrive: 1120,
      dragEnd: 2320,
      titleEnd: 4040,
      exitDx: -48,
      exitDy: 10,
    },
    // 04 Version Control
    {
      entryX: sw + 36,
      entryY: categories[3].top + 26,
      arcX: categories[3].right + 14,
      arcY: categories[3].top - 14,
      arrive: 1180,
      dragEnd: 2420,
      titleEnd: 4160,
      exitDx: 48,
      exitDy: 14,
    },
    // 05 Tools and IDEs
    {
      entryX: -36,
      entryY: sh * 0.9,
      arcX: categories[4].left * 0.5,
      arcY: categories[4].bottom + 24,
      arrive: 1240,
      dragEnd: 2520,
      titleEnd: 4300,
      exitDx: -46,
      exitDy: 42,
    },
    // 06 Familiar Operating Systems
    {
      entryX: sw + 36,
      entryY: sh * 0.92,
      arcX: categories[5].right + 14,
      arcY: categories[5].bottom + 22,
      arrive: 1300,
      dragEnd: 2600,
      titleEnd: 4420,
      exitDx: 48,
      exitDy: 42,
    },
  ];

  const catResults = categories.map((rect, idx) => {
    const cfg = catConfigs[idx];
    const left = rect.left + offX[idx];
    const top = rect.top + offY[idx];
    const right = rect.right + offX[idx];
    const bottom = rect.bottom + offY[idx];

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
      x = lerp(left + 26, Math.min(right - 24, left + 250), p);
      y = top + 34;
      clicking = t < cfg.dragEnd + 120;
      clickSeq = 2;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      titleProgress = 1;
      const restP = easeOutQuart(
        progressBetween(t, cfg.titleEnd, cfg.titleEnd + 380)
      );
      const endTitleX = Math.min(right - 24, left + 250);
      x = lerp(endTitleX, right - 12, restP) + exitProgress * cfg.exitDx;
      y = lerp(top + 34, top + 14, restP) + exitProgress * cfg.exitDy;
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
  // CURSOR 8 — TECHNOLOGY LOGOS (sweeps across all 6 categories placing logos)
  // =========================================================================
  const logoProgress = [0, 0, 0, 0, 0, 0];
  let logoX = sw * 0.25;
  let logoY = -36;
  let logoClicking = false;
  let logoClickSeq = 0;

  const logoStart = 2180;
  const logoEnd = 5920;

  if (t < logoStart) {
    const p = easeInOutCubic(
      progressBetween(t, INITIAL_EMPTY_BEAT_MS, logoStart)
    );
    const pt = quadBezier(
      sw * 0.24,
      -34,
      categories[0].left + 60,
      categories[0].top * 0.55,
      categories[0].left + 54,
      categories[0].top + categories[0].height * 0.58,
      p
    );
    logoX = pt.x;
    logoY = pt.y;
  } else if (t < logoEnd) {
    const totalP = progressBetween(t, logoStart, logoEnd);
    const segmentFloat = totalP * 6;
    const segIdx = Math.min(5, Math.floor(segmentFloat));
    const segP = clamp01(segmentFloat - segIdx);

    for (let i = 0; i < 6; i++) {
      if (i < segIdx) {
        logoProgress[i] = 1;
      } else if (i === segIdx) {
        logoProgress[i] = easeOutQuart(segP);
      }
    }

    const activeRect = categories[segIdx];
    const lx0 = activeRect.left + offX[segIdx] + 44;
    const lx1 = activeRect.right + offX[segIdx] - 44;
    const ly = activeRect.top + offY[segIdx] + activeRect.height * 0.56;
    logoX = lerp(lx0, lx1, easeInOutCubic(segP));
    logoY = ly + Math.sin(segP * Math.PI * 2) * 5;
    logoClicking = segP < 0.22;
    logoClickSeq = segIdx + 1;
  } else {
    for (let i = 0; i < 6; i++) logoProgress[i] = 1;
    const last = categories[5];
    const restP = easeOutQuart(progressBetween(t, logoEnd, logoEnd + 360));
    logoX =
      lerp(last.right - 44, last.right + 16, restP) + exitProgress * 44;
    logoY =
      lerp(last.top + last.height * 0.56, last.top + last.height * 0.42, restP) +
      exitProgress * 22;
    logoClickSeq = 6;
  }

  // =========================================================================
  // CURSOR 9 — TECHNOLOGY NAMES & ALIGNMENT (labels underneath each logo)
  // =========================================================================
  const labelProgress = [0, 0, 0, 0, 0, 0];
  let nameX = sw * 0.72;
  let nameY = sh + 36;
  let nameClicking = false;
  let nameClickSeq = 0;

  const nameStart = 2640;
  const nameEnd = 6360;

  if (t < nameStart) {
    const p = easeInOutCubic(
      progressBetween(t, INITIAL_EMPTY_BEAT_MS, nameStart)
    );
    const pt = quadBezier(
      sw * 0.72,
      sh + 36,
      categories[0].left + categories[0].width * 0.65,
      sh * 0.52,
      categories[0].left + 44,
      categories[0].bottom - 26,
      p
    );
    nameX = pt.x;
    nameY = pt.y;
  } else if (t < nameEnd) {
    const totalP = progressBetween(t, nameStart, nameEnd);
    const segmentFloat = totalP * 6;
    const segIdx = Math.min(5, Math.floor(segmentFloat));
    const segP = clamp01(segmentFloat - segIdx);

    for (let i = 0; i < 6; i++) {
      if (i < segIdx) {
        labelProgress[i] = 1;
      } else if (i === segIdx) {
        labelProgress[i] = easeOutQuart(segP);
      }
    }

    const activeRect = categories[segIdx];
    const nx0 = activeRect.left + offX[segIdx] + 44;
    const nx1 = activeRect.right + offX[segIdx] - 44;
    const ny = activeRect.bottom + offY[segIdx] - 26;
    nameX = lerp(nx0, nx1, easeInOutCubic(segP));
    nameY = ny;
    nameClicking = segP < 0.2;
    nameClickSeq = segIdx + 1;
  } else {
    for (let i = 0; i < 6; i++) labelProgress[i] = 1;
    const last = categories[5];
    const restP = easeOutQuart(progressBetween(t, nameEnd, nameEnd + 340));
    nameX =
      lerp(last.right - 44, last.right + 18, restP) + exitProgress * 46;
    nameY = lerp(last.bottom - 26, last.bottom + 8, restP) + exitProgress * 34;
    nameClickSeq = 6;
  }

  const cursors: SkillsCursorState[] = [
    {
      id: 'skillsHeading',
      label: 'Heading',
      color: '#7AA2F7',
      x: hX,
      y: hY,
      opacity: cursorOpacity,
      clicking: hClicking,
      clickSeq: hClickSeq,
    },
    {
      id: 'catLang',
      label: 'Languages',
      color: '#7BD88F',
      x: catResults[0].x,
      y: catResults[0].y,
      opacity: cursorOpacity,
      clicking: catResults[0].clicking,
      clickSeq: catResults[0].clickSeq,
    },
    {
      id: 'catWeb',
      label: 'Web Dev',
      color: '#F4A261',
      x: catResults[1].x,
      y: catResults[1].y,
      opacity: cursorOpacity,
      clicking: catResults[1].clicking,
      clickSeq: catResults[1].clickSeq,
    },
    {
      id: 'catDb',
      label: 'Database',
      color: '#56D3C4',
      x: catResults[2].x,
      y: catResults[2].y,
      opacity: cursorOpacity,
      clicking: catResults[2].clicking,
      clickSeq: catResults[2].clickSeq,
    },
    {
      id: 'catOs',
      label: 'Operating Sys',
      color: '#F28482',
      x: catResults[3].x,
      y: catResults[3].y,
      opacity: cursorOpacity,
      clicking: catResults[3].clicking,
      clickSeq: catResults[3].clickSeq,
    },
    {
      id: 'catTools',
      label: 'Tools & IDEs',
      color: '#7AA2F7',
      x: catResults[4].x,
      y: catResults[4].y,
      opacity: cursorOpacity,
      clicking: catResults[4].clicking,
      clickSeq: catResults[4].clickSeq,
    },
    {
      id: 'catVcs',
      label: 'Version Ctrl',
      color: '#BB9AF7',
      x: catResults[5].x,
      y: catResults[5].y,
      opacity: cursorOpacity,
      clicking: catResults[5].clicking,
      clickSeq: catResults[5].clickSeq,
    },
    {
      id: 'techLogos',
      label: 'Tech Logos',
      color: '#E9C46A',
      x: logoX,
      y: logoY,
      opacity: cursorOpacity,
      clicking: logoClicking,
      clickSeq: logoClickSeq,
    },
    {
      id: 'techNames',
      label: 'Tech Labels',
      color: '#A3E635',
      x: nameX,
      y: nameY,
      opacity: cursorOpacity,
      clicking: nameClicking,
      clickSeq: nameClickSeq,
    },
    {
      id: 'skillsFinal',
      label: 'Final Styling',
      color: '#F4A261',
      x: finX,
      y: finY,
      opacity: cursorOpacity,
      clicking: finClicking,
      clickSeq: finClickSeq,
    },
  ];

  const categoryStates = catResults.map((res, idx): SkillCategoryBuildState => ({
    frameProgress: res.frameProgress,
    showFrame: res.showFrame,
    surfaceOpacity: res.surfaceOpacity,
    titleProgress: res.titleProgress,
    titleTyping: res.titleTyping,
    logoProgress: logoProgress[idx],
    labelProgress: labelProgress[idx],
    refineProgress: refProg[idx],
    offsetX: offX[idx],
    offsetY: offY[idx],
    frameDimensions: {
      width: Math.round(categories[idx].width * res.frameProgress),
      height: Math.round(categories[idx].height * res.frameProgress),
    },
  })) as [
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
  ];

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
    categories: categoryStates,
    layoutGuides: {
      visible: showGuides,
      opacity: guideOpacity,
      label: guideLabel,
    },
    sectionRefineProgress,
    allDone: false,
  };
}

export function useSkillsBuilder(
  anchorsRef: React.RefObject<SkillsAnchors>
): {
  state: SkillsBuilderState;
  triggerBuild: () => void;
} {
  const [state, setState] = useState<SkillsBuilderState>(() =>
    createIdleState()
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const layoutRef = useRef<MeasuredSkills | null>(null);

  const triggerBuild = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureSkills(anchorsRef.current);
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
        layoutRef.current = measureSkills(anchorsRef.current);
      }

      if (layoutRef.current) {
        const next = evaluateSkillsTimeline(elapsed, layoutRef.current);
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
        layoutRef.current = measureSkills(anchorsRef.current);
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
