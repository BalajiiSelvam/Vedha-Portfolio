import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ProjectRowBuildState,
  ProjectsAnchors,
  ProjectsBuilderState,
  ProjectsCursorState,
} from '../types/projects';

const HEADING_TEXT = 'My Projects';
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

interface MeasuredProjects {
  sw: number;
  sh: number;
  heading: RelRect;
  rows: [RelRect, RelRect, RelRect];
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

function measureProjects(anchors: ProjectsAnchors): MeasuredProjects {
  const secRect = anchors.section?.getBoundingClientRect();
  const originLeft = secRect?.left ?? 0;
  const originTop = secRect?.top ?? 0;
  const sw = secRect?.width || window.innerWidth || 1440;
  const sh = secRect?.height || window.innerHeight || 960;

  const rowW = Math.min(1040, sw - 96);
  const rowLeft = (sw - rowW) / 2;

  const heading = relRectOf(anchors.heading, originLeft, originTop, {
    left: sw * 0.5 - 130,
    top: 64,
    right: sw * 0.5 + 130,
    bottom: 124,
    width: 260,
    height: 60,
  });

  const rows: [RelRect, RelRect, RelRect] = [0, 1, 2].map((idx) =>
    relRectOf(anchors.rows[idx], originLeft, originTop, {
      left: rowLeft,
      top: 170 + idx * 235,
      right: rowLeft + rowW,
      bottom: 170 + idx * 235 + 205,
      width: rowW,
      height: 205,
    })
  ) as [RelRect, RelRect, RelRect];

  return { sw, sh, heading, rows };
}

function createEmptyRow(): ProjectRowBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    titleProgress: 0,
    titleTyping: false,
    metaProgress: 0,
    descProgress: 0,
    descTyping: false,
    stackProgress: 0,
    linkProgress: 0,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createIdleState(): ProjectsBuilderState {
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
    rows: [createEmptyRow(), createEmptyRow(), createEmptyRow()],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 0,
    allDone: false,
  };
}

function createCompletedState(): ProjectsBuilderState {
  const doneRow = (): ProjectRowBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    titleProgress: 1,
    titleTyping: false,
    metaProgress: 1,
    descProgress: 1,
    descTyping: false,
    stackProgress: 1,
    linkProgress: 1,
    refineProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 1040, height: 205 },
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
    rows: [doneRow(), doneRow(), doneRow()],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 1,
    allDone: true,
  };
}

function evaluateProjectsTimeline(
  t: number,
  m: MeasuredProjects
): ProjectsBuilderState {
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

  const { sw, sh, heading, rows } = m;
  const [r0, r1, r2] = rows;

  // =========================================================================
  // CURSOR 10 — FINAL LAYOUT, SPACING & STYLING (drives live alignment shifts)
  // =========================================================================
  let finX = sw * 0.88;
  let finY = sh + 36;
  let finClicking = false;
  let finClickSeq = 0;
  let r0OffX = -16;
  let r0OffY = 10;
  let r1OffX = 16;
  let r1OffY = -8;
  let r2OffX = -14;
  let r2OffY = 12;
  let r0Ref = 0;
  let r1Ref = 0;
  let r2Ref = 0;
  let showGuides = false;
  let guideOpacity = 0;
  let guideLabel: string | null = null;
  let sectionRefineProgress = 0;

  if (t < 1500) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1500));
    const pt = quadBezier(
      sw * 0.9,
      sh + 36,
      sw * 0.94,
      sh * 0.55,
      r0.left - 18,
      r0.top,
      p
    );
    finX = pt.x;
    finY = pt.y;
  } else if (t < 2900) {
    // Pull vertical left-edge alignment rail across all 3 projects
    const p = easeInOutCubic(progressBetween(t, 1500, 2900));
    showGuides = true;
    guideOpacity = Math.min(1, p * 1.4);
    sectionRefineProgress = p * 0.3;
    finX = r0.left - 14;
    finY = lerp(r0.top, r2.bottom, p);
    finClicking = t < 1620;
    finClickSeq = 1;
  } else if (t < 4200) {
    // Align & polish Project 1
    showGuides = true;
    guideOpacity = 1;
    const p = easeOutQuart(progressBetween(t, 3180, 4200));
    r0OffX = lerp(-16, 0, p);
    r0OffY = lerp(10, 0, p);
    r0Ref = p;
    sectionRefineProgress = 0.3 + p * 0.22;
    if (t < 3180) {
      const mP = easeInOutCubic(progressBetween(t, 2900, 3180));
      finX = lerp(r0.left - 14, r0.left + r0OffX, mP);
      finY = lerp(r2.bottom, r0.top + r0.height * 0.5 + r0OffY, mP);
      finClickSeq = 1;
    } else {
      finX = lerp(r0.left + r0OffX, r0.right, p);
      finY = r0.bottom + r0OffY;
      guideLabel = 'align: project-01';
      finClicking = t < 3300;
      finClickSeq = 2;
    }
  } else if (t < 5400) {
    // Align & polish Project 2
    showGuides = true;
    guideOpacity = 1;
    r0OffX = 0;
    r0OffY = 0;
    r0Ref = 1;
    const p = easeOutQuart(progressBetween(t, 4480, 5400));
    r1OffX = lerp(16, 0, p);
    r1OffY = lerp(-8, 0, p);
    r1Ref = p;
    sectionRefineProgress = 0.52 + p * 0.24;
    if (t < 4480) {
      const mP = easeInOutCubic(progressBetween(t, 4200, 4480));
      finX = lerp(r0.right, r1.left + r1OffX, mP);
      finY = lerp(r0.bottom, r1.bottom + r1OffY, mP);
      finClickSeq = 2;
    } else {
      finX = lerp(r1.left + r1OffX, r1.right, p);
      finY = r1.bottom + r1OffY;
      guideLabel = 'spacing: 32px';
      finClicking = t < 4600;
      finClickSeq = 3;
    }
  } else if (t < 6620) {
    // Align & polish Project 3
    showGuides = t < 6420;
    guideOpacity = t < 6100 ? 1 : 1 - progressBetween(t, 6100, 6420);
    r0OffX = 0;
    r0OffY = 0;
    r0Ref = 1;
    r1OffX = 0;
    r1OffY = 0;
    r1Ref = 1;
    const p = easeOutQuart(progressBetween(t, 5680, 6620));
    r2OffX = lerp(-14, 0, p);
    r2OffY = lerp(12, 0, p);
    r2Ref = p;
    sectionRefineProgress = 0.76 + p * 0.24;
    if (t < 5680) {
      const mP = easeInOutCubic(progressBetween(t, 5400, 5680));
      finX = lerp(r1.right, r2.left + r2OffX, mP);
      finY = lerp(r1.bottom, r2.bottom + r2OffY, mP);
      finClickSeq = 3;
    } else {
      finX = lerp(r2.left + r2OffX, r2.right, p);
      finY = r2.bottom + r2OffY;
      guideLabel = t < 6320 ? 'layout: finalized' : null;
      finClicking = t < 5800 || (t >= 6480 && t < 6600);
      finClickSeq = t >= 6480 ? 5 : 4;
    }
  } else {
    r0OffX = 0;
    r0OffY = 0;
    r1OffX = 0;
    r1OffY = 0;
    r2OffX = 0;
    r2OffY = 0;
    r0Ref = 1;
    r1Ref = 1;
    r2Ref = 1;
    sectionRefineProgress = 1;
    showGuides = false;
    guideOpacity = 0;
    guideLabel = null;
    finX = r2.right + 14 + exitProgress * 48;
    finY = r2.bottom + 14 + exitProgress * 44;
    finClickSeq = 5;
  }

  // =========================================================================
  // CURSOR 1 — PROJECTS SECTION HEADING ("My Projects")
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
      sw * 0.35,
      -34,
      heading.left - 36,
      heading.top * 0.6,
      heading.left,
      heading.top,
      p
    );
    hX = pt.x;
    hY = pt.y;
  } else if (t < 1760) {
    const p = easeInOutCubic(progressBetween(t, 960, 1760));
    headBoxProgress = p;
    showHeadBox = true;
    hX = lerp(heading.left, heading.right, p);
    hY = lerp(heading.top, heading.bottom, p);
    hClicking = t < 1090;
    hClickSeq = 1;
  } else if (t < 3400) {
    headBoxProgress = 1;
    showHeadBox = true;
    headTyping = true;
    const p = progressBetween(t, 1760, 3400);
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
    hClicking = t < 1880;
    hClickSeq = 2;
  } else {
    headBoxProgress = 1;
    headTypedChars = HEADING_TEXT.length;
    headStyled = t >= 3520;
    showHeadBox = t < 3680;
    const restP = easeOutQuart(progressBetween(t, 3400, 3920));
    hX = lerp(heading.right - 6, heading.right + 32, restP) + exitProgress * 36;
    hY = lerp(heading.top + heading.height * 0.54, heading.top - 14, restP) - exitProgress * 46;
    hClicking = t >= 3640 && t < 3760;
    hClickSeq = t >= 3640 ? 3 : 2;
  }

  // =========================================================================
  // HELPER — PROJECT TITLE + CONTAINER CREATORS (Cursors 2, 4, 7)
  // =========================================================================
  function evalProjectTitleBuilder(
    rect: RelRect,
    offX: number,
    offY: number,
    entryX: number,
    entryY: number,
    arcX: number,
    arcY: number,
    arriveTime: number,
    dragEnd: number,
    titleEnd: number,
    metaEnd: number,
    exitDx: number,
    exitDy: number
  ) {
    const left = rect.left + offX;
    const top = rect.top + offY;
    const right = rect.right + offX;
    const bottom = rect.bottom + offY;
    const leftColRight = left + rect.width * 0.27;

    let x = entryX;
    let y = entryY;
    let clicking = false;
    let clickSeq = 0;
    let frameProgress = 0;
    let showFrame = false;
    let surfaceOpacity = 0;
    let titleProgress = 0;
    let titleTyping = false;
    let metaProgress = 0;

    if (t < arriveTime) {
      const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, arriveTime));
      const pt = quadBezier(entryX, entryY, arcX, arcY, left, top, p);
      x = pt.x;
      y = pt.y;
    } else if (t < dragEnd) {
      const p = easeInOutCubic(progressBetween(t, arriveTime, dragEnd));
      frameProgress = p;
      showFrame = true;
      surfaceOpacity = Math.max(0, (p - 0.35) / 0.65);
      x = lerp(left, right, p);
      y = lerp(top, bottom, p);
      clicking = t < arriveTime + 130;
      clickSeq = 1;
    } else if (t < titleEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      showFrame = t < dragEnd + 360;
      titleTyping = true;
      const p = progressBetween(t, dragEnd, titleEnd);
      titleProgress = p;
      // Number at top of Left 30%, then Project Name directly below
      x = lerp(left + 26, leftColRight, clamp01((p * 2) % 1));
      y = top + (p < 0.2 ? 48 : p < 0.6 ? 92 : 120);
      clicking = t < dragEnd + 120;
      clickSeq = 2;
    } else if (t < metaEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      titleProgress = 1;
      const p = easeOutQuart(progressBetween(t, titleEnd, metaEnd));
      metaProgress = p;
      // Date / Status directly below Project Name inside Left 30%
      x = lerp(left + 26, left + rect.width * 0.22, p);
      y = top + rect.height * 0.65;
      clicking = t < titleEnd + 130;
      clickSeq = 3;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      titleProgress = 1;
      metaProgress = 1;
      const restP = easeOutQuart(progressBetween(t, metaEnd, metaEnd + 380));
      x = lerp(left + rect.width * 0.22, left - 18, restP) + exitProgress * exitDx;
      y = lerp(top + rect.height * 0.65, top + 16, restP) + exitProgress * exitDy;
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
      titleProgress,
      titleTyping,
      metaProgress,
    };
  }

  // Cursor 2 — Project 1 Title & Ongoing Status
  const p1Title = evalProjectTitleBuilder(
    r0,
    r0OffX,
    r0OffY,
    -36,
    r0.top - 40,
    r0.left * 0.5,
    r0.top - 30,
    980,
    2180,
    4050,
    4850,
    -52,
    -26
  );

  // Cursor 4 — Project 2 Title & Date
  const p2Title = evalProjectTitleBuilder(
    r1,
    r1OffX,
    r1OffY,
    -36,
    r1.top + 30,
    r1.left * 0.45,
    r1.top - 24,
    1080,
    2320,
    4150,
    4980,
    -48,
    12
  );

  // Cursor 7 — Project 3 Title & Date
  const p3Title = evalProjectTitleBuilder(
    r2,
    r2OffX,
    r2OffY,
    -36,
    sh * 0.92,
    r2.left * 0.5,
    r2.bottom + 24,
    1140,
    2440,
    4280,
    5120,
    -46,
    40
  );

  // =========================================================================
  // HELPER — PROJECT DESCRIPTION & GITHUB LINK CURSORS (Cursors 3, 6, 9)
  // =========================================================================
  function evalDescAndLink(
    rect: RelRect,
    offX: number,
    offY: number,
    entryX: number,
    entryY: number,
    arcX: number,
    arcY: number,
    arriveTime: number,
    typeStart: number,
    typeEnd: number,
    hasLink: boolean,
    linkEnd: number,
    exitDx: number,
    exitDy: number
  ) {
    // Description fills the 70% right panel
    const descLeft = rect.left + offX + rect.width * 0.34;
    const descRight = rect.right + offX - 30;
    const descTop = rect.top + offY + 38;
    const descBottom = rect.top + offY + rect.height * 0.66;
    // GitHub link sits directly below Date in the 30% left panel
    const linkX = rect.left + offX + 68;
    const linkY = rect.top + offY + rect.height * 0.78;

    let x = entryX;
    let y = entryY;
    let clicking = false;
    let clickSeq = 0;
    let descProgress = 0;
    let descTyping = false;
    let linkProgress = 0;

    if (t < arriveTime) {
      const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, arriveTime));
      const pt = quadBezier(entryX, entryY, arcX, arcY, descLeft, descTop, p);
      x = pt.x;
      y = pt.y;
    } else if (t < typeStart) {
      const p = progressBetween(t, arriveTime, typeStart);
      x = descLeft + Math.sin(p * Math.PI * 2) * 14;
      y = descTop + Math.cos(p * Math.PI * 2) * 5;
    } else if (t < typeEnd) {
      const p = progressBetween(t, typeStart, typeEnd);
      descProgress = p;
      descTyping = true;
      const lines = 4;
      const exactLine = p * lines;
      const lineIdx = Math.min(lines - 1, Math.floor(exactLine));
      const lineP = exactLine - lineIdx;
      x = lerp(descLeft, descRight, clamp01(lineP));
      y = lerp(descTop, descBottom, (lineIdx + 0.45) / lines);
      clicking = t < typeStart + 120;
      clickSeq = 1;
    } else if (hasLink && t < linkEnd) {
      descProgress = 1;
      const moveWindow = typeEnd + 360;
      if (t < moveWindow) {
        const p = easeInOutCubic(progressBetween(t, typeEnd, moveWindow));
        const pt = quadBezier(
          descRight,
          descBottom,
          rect.left + rect.width * 0.35,
          rect.bottom + 14,
          linkX - 36,
          linkY,
          p
        );
        x = pt.x;
        y = pt.y;
        clickSeq = 1;
      } else {
        const p = easeOutQuart(progressBetween(t, moveWindow, linkEnd));
        linkProgress = p;
        x = lerp(linkX - 36, linkX + 46, p);
        y = linkY;
        clicking = t < moveWindow + 130;
        clickSeq = 2;
      }
    } else {
      descProgress = 1;
      linkProgress = hasLink ? 1 : 0;
      const anchorX = hasLink ? linkX + 46 : descRight;
      const anchorY = hasLink ? linkY : descBottom;
      const restP = easeOutQuart(
        progressBetween(t, hasLink ? linkEnd : typeEnd, (hasLink ? linkEnd : typeEnd) + 340)
      );
      x = lerp(anchorX, anchorX + 24, restP) + exitProgress * exitDx;
      y = lerp(anchorY, anchorY + 14, restP) + exitProgress * exitDy;
      clickSeq = hasLink ? 2 : 1;
    }

    return { x, y, clicking, clickSeq, descProgress, descTyping, linkProgress };
  }

  // Cursor 3 — Project 1 Description
  const p1Desc = evalDescAndLink(
    r0,
    r0OffX,
    r0OffY,
    sw + 36,
    r0.top - 24,
    r0.right + 10,
    r0.top - 40,
    1380,
    2280,
    5350,
    false,
    5350,
    46,
    -24
  );

  // Cursor 6 — Project 2 Description & GitHub Link
  const p2Desc = evalDescAndLink(
    r1,
    r1OffX,
    r1OffY,
    sw + 36,
    r1.top + 40,
    r1.right + 16,
    r1.top - 10,
    1460,
    2400,
    5150,
    true,
    6050,
    44,
    10
  );

  // Cursor 9 — Project 3 Description & GitHub Link
  const p3Desc = evalDescAndLink(
    r2,
    r2OffX,
    r2OffY,
    sw + 36,
    sh * 0.88,
    r2.right + 18,
    r2.bottom + 20,
    1520,
    2520,
    5320,
    true,
    6220,
    48,
    36
  );

  // =========================================================================
  // HELPER — TECH STACK CURSORS (Cursors 5 & 8)
  // =========================================================================
  function evalTechStackCursor(
    rect: RelRect,
    offX: number,
    offY: number,
    entryX: number,
    entryY: number,
    arcX: number,
    arcY: number,
    arriveTime: number,
    buildStart: number,
    buildEnd: number,
    exitDx: number,
    exitDy: number
  ) {
    // Tech Stack sits below the description inside the 70% right panel
    const stackLeft = rect.left + offX + rect.width * 0.34;
    const stackRight = rect.right + offX - 44;
    const stackY = rect.bottom + offY - 34;

    let x = entryX;
    let y = entryY;
    let clicking = false;
    let clickSeq = 0;
    let stackProgress = 0;

    if (t < arriveTime) {
      const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, arriveTime));
      const pt = quadBezier(entryX, entryY, arcX, arcY, stackLeft, stackY, p);
      x = pt.x;
      y = pt.y;
    } else if (t < buildStart) {
      const p = progressBetween(t, arriveTime, buildStart);
      x = stackLeft + Math.sin(p * Math.PI * 2) * 16;
      y = stackY + Math.cos(p * Math.PI * 2) * 4;
    } else if (t < buildEnd) {
      const p = easeOutQuart(progressBetween(t, buildStart, buildEnd));
      stackProgress = p;
      x = lerp(stackLeft, stackRight, p);
      y = stackY + Math.sin(p * Math.PI * 4) * 3;
      const step = Math.floor(p * 4);
      const localStep = p * 4 - step;
      clicking = localStep < 0.18;
      clickSeq = 1 + step;
    } else {
      stackProgress = 1;
      const restP = easeOutQuart(progressBetween(t, buildEnd, buildEnd + 340));
      x = lerp(stackRight, stackRight + 26, restP) + exitProgress * exitDx;
      y = lerp(stackY, stackY + 12, restP) + exitProgress * exitDy;
      clickSeq = 5;
    }

    return { x, y, clicking, clickSeq, stackProgress };
  }

  // Cursor 5 — Project 2 Tech Stack
  const p2Stack = evalTechStackCursor(
    r1,
    r1OffX,
    r1OffY,
    sw * 0.68,
    -34,
    r1.right - 60,
    r1.top * 0.65,
    1720,
    3150,
    5620,
    38,
    -16
  );

  // Cursor 8 — Project 3 Tech Stack
  const p3Stack = evalTechStackCursor(
    r2,
    r2OffX,
    r2OffY,
    sw * 0.42,
    sh + 36,
    r2.left + r2.width * 0.3,
    r2.bottom + 36,
    1780,
    3320,
    5780,
    24,
    46
  );

  const cursors: ProjectsCursorState[] = [
    {
      id: 'projHeading',
      label: 'Heading',
      color: '#7AA2F7',
      x: hX,
      y: hY,
      opacity: cursorOpacity,
      clicking: hClicking,
      clickSeq: hClickSeq,
    },
    {
      id: 'p1Title',
      label: 'Project 1 Title',
      color: '#7BD88F',
      x: p1Title.x,
      y: p1Title.y,
      opacity: cursorOpacity,
      clicking: p1Title.clicking,
      clickSeq: p1Title.clickSeq,
    },
    {
      id: 'p1Desc',
      label: 'Project 1 Desc',
      color: '#56D3C4',
      x: p1Desc.x,
      y: p1Desc.y,
      opacity: cursorOpacity,
      clicking: p1Desc.clicking,
      clickSeq: p1Desc.clickSeq,
    },
    {
      id: 'p2Title',
      label: 'MyAI Title',
      color: '#F4A261',
      x: p2Title.x,
      y: p2Title.y,
      opacity: cursorOpacity,
      clicking: p2Title.clicking,
      clickSeq: p2Title.clickSeq,
    },
    {
      id: 'p2Stack',
      label: 'MyAI Stack',
      color: '#E9C46A',
      x: p2Stack.x,
      y: p2Stack.y,
      opacity: cursorOpacity,
      clicking: p2Stack.clicking,
      clickSeq: p2Stack.clickSeq,
    },
    {
      id: 'p2Desc',
      label: 'MyAI Desc & Link',
      color: '#F28482',
      x: p2Desc.x,
      y: p2Desc.y,
      opacity: cursorOpacity,
      clicking: p2Desc.clicking,
      clickSeq: p2Desc.clickSeq,
    },
    {
      id: 'p3Title',
      label: 'DrawZ Title',
      color: '#7AA2F7',
      x: p3Title.x,
      y: p3Title.y,
      opacity: cursorOpacity,
      clicking: p3Title.clicking,
      clickSeq: p3Title.clickSeq,
    },
    {
      id: 'p3Stack',
      label: 'DrawZ Stack',
      color: '#BB9AF7',
      x: p3Stack.x,
      y: p3Stack.y,
      opacity: cursorOpacity,
      clicking: p3Stack.clicking,
      clickSeq: p3Stack.clickSeq,
    },
    {
      id: 'p3Desc',
      label: 'DrawZ Desc & Link',
      color: '#A3E635',
      x: p3Desc.x,
      y: p3Desc.y,
      opacity: cursorOpacity,
      clicking: p3Desc.clicking,
      clickSeq: p3Desc.clickSeq,
    },
    {
      id: 'projFinal',
      label: 'Final Styling',
      color: '#F4A261',
      x: finX,
      y: finY,
      opacity: cursorOpacity,
      clicking: finClicking,
      clickSeq: finClickSeq,
    },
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
    rows: [
      {
        frameProgress: p1Title.frameProgress,
        showFrame: p1Title.showFrame,
        surfaceOpacity: p1Title.surfaceOpacity,
        titleProgress: p1Title.titleProgress,
        titleTyping: p1Title.titleTyping,
        metaProgress: p1Title.metaProgress,
        descProgress: p1Desc.descProgress,
        descTyping: p1Desc.descTyping,
        stackProgress: 0,
        linkProgress: 0,
        refineProgress: r0Ref,
        offsetX: r0OffX,
        offsetY: r0OffY,
        frameDimensions: {
          width: Math.round(r0.width * p1Title.frameProgress),
          height: Math.round(r0.height * p1Title.frameProgress),
        },
      },
      {
        frameProgress: p2Title.frameProgress,
        showFrame: p2Title.showFrame,
        surfaceOpacity: p2Title.surfaceOpacity,
        titleProgress: p2Title.titleProgress,
        titleTyping: p2Title.titleTyping,
        metaProgress: p2Title.metaProgress,
        descProgress: p2Desc.descProgress,
        descTyping: p2Desc.descTyping,
        stackProgress: p2Stack.stackProgress,
        linkProgress: p2Desc.linkProgress,
        refineProgress: r1Ref,
        offsetX: r1OffX,
        offsetY: r1OffY,
        frameDimensions: {
          width: Math.round(r1.width * p2Title.frameProgress),
          height: Math.round(r1.height * p2Title.frameProgress),
        },
      },
      {
        frameProgress: p3Title.frameProgress,
        showFrame: p3Title.showFrame,
        surfaceOpacity: p3Title.surfaceOpacity,
        titleProgress: p3Title.titleProgress,
        titleTyping: p3Title.titleTyping,
        metaProgress: p3Title.metaProgress,
        descProgress: p3Desc.descProgress,
        descTyping: p3Desc.descTyping,
        stackProgress: p3Stack.stackProgress,
        linkProgress: p3Desc.linkProgress,
        refineProgress: r2Ref,
        offsetX: r2OffX,
        offsetY: r2OffY,
        frameDimensions: {
          width: Math.round(r2.width * p3Title.frameProgress),
          height: Math.round(r2.height * p3Title.frameProgress),
        },
      },
    ],
    layoutGuides: {
      visible: showGuides,
      opacity: guideOpacity,
      label: guideLabel,
    },
    sectionRefineProgress,
    allDone: false,
  };
}

export function useProjectsBuilder(
  anchorsRef: React.RefObject<ProjectsAnchors>
): {
  state: ProjectsBuilderState;
  triggerBuild: () => void;
} {
  const [state, setState] = useState<ProjectsBuilderState>(() =>
    createIdleState()
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const layoutRef = useRef<MeasuredProjects | null>(null);

  const triggerBuild = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureProjects(anchorsRef.current);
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
        layoutRef.current = measureProjects(anchorsRef.current);
      }

      if (layoutRef.current) {
        const next = evaluateProjectsTimeline(elapsed, layoutRef.current);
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
        layoutRef.current = measureProjects(anchorsRef.current);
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
