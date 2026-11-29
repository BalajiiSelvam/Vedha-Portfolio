import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EducationAnchors,
  EducationBuilderState,
  EducationCardBuildState,
  EducationCursorState,
} from '../types/education';

const HEADING_TEXT = 'Education';
const INITIAL_EMPTY_BEAT_MS = 340;
const EXIT_START_MS = 6750;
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

interface MeasuredEducation {
  sw: number;
  sh: number;
  divider: RelRect;
  heading: RelRect;
  cards: [RelRect, RelRect, RelRect];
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

function measureEducation(anchors: EducationAnchors): MeasuredEducation {
  const secRect = anchors.section?.getBoundingClientRect();
  const originLeft = secRect?.left ?? 0;
  const originTop = secRect?.top ?? 0;
  const sw = secRect?.width || window.innerWidth || 1440;
  const sh = secRect?.height || window.innerHeight || 860;

  const containerLeft = Math.max(48, (sw - 1200) / 2 + 48);
  const cardW = Math.min(350, (sw - containerLeft * 2 - 64) / 3);
  const cardTop = sh * 0.36;

  const divider = relRectOf(anchors.divider, originLeft, originTop, {
    left: containerLeft,
    top: sh * 0.22,
    right: containerLeft + 56,
    bottom: sh * 0.22 + 2,
    width: 56,
    height: 2,
  });

  const heading = relRectOf(anchors.heading, originLeft, originTop, {
    left: containerLeft,
    top: divider.bottom + 18,
    right: containerLeft + 240,
    bottom: divider.bottom + 72,
    width: 240,
    height: 54,
  });

  const cards: [RelRect, RelRect, RelRect] = [0, 1, 2].map((idx) =>
    relRectOf(anchors.cards[idx], originLeft, originTop, {
      left: containerLeft + idx * (cardW + 32),
      top: cardTop,
      right: containerLeft + idx * (cardW + 32) + cardW,
      bottom: cardTop + 320,
      width: cardW,
      height: 320,
    })
  ) as [RelRect, RelRect, RelRect];

  return { sw, sh, divider, heading, cards };
}

function createEmptyCard(): EducationCardBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    infoProgress: 0,
    typingActive: false,
    typographyProgress: 0,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createIdleState(): EducationBuilderState {
  return {
    status: 'idle',
    cursors: [],
    heading: {
      dividerProgress: 0,
      boxProgress: 0,
      showBox: false,
      typedChars: 0,
      typingActive: false,
      typographyProgress: 0,
      showTypeGuide: false,
    },
    cards: [createEmptyCard(), createEmptyCard(), createEmptyCard()],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 0,
    allDone: false,
  };
}

function createCompletedState(): EducationBuilderState {
  const doneCard = (): EducationCardBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    infoProgress: 1,
    typingActive: false,
    typographyProgress: 1,
    refineProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 350, height: 320 },
  });

  return {
    status: 'done',
    cursors: [],
    heading: {
      dividerProgress: 1,
      boxProgress: 1,
      showBox: false,
      typedChars: HEADING_TEXT.length,
      typingActive: false,
      typographyProgress: 1,
      showTypeGuide: false,
    },
    cards: [doneCard(), doneCard(), doneCard()],
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 1,
    allDone: true,
  };
}

function evaluateEducationTimeline(
  t: number,
  m: MeasuredEducation
): EducationBuilderState {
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

  const { sw, sh, divider, heading, cards } = m;
  const [c0, c1, c2] = cards;

  // =========================================================================
  // CURSOR 8 — CARD LAYOUT & HORIZONTAL ALIGNMENT (computed first for live offsets)
  // =========================================================================
  let layX = sw * 0.5;
  let layY = sh + 36;
  let layClicking = false;
  let layClickSeq = 0;
  let c0OffX = -14;
  let c0OffY = 18;
  let c1OffX = 0;
  let c1OffY = -16;
  let c2OffX = 14;
  let c2OffY = 20;
  let showGuides = false;
  let guideOpacity = 0;
  let guideLabel: string | null = null;

  if (t < 1150) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1150));
    const pt = quadBezier(
      sw * 0.5,
      sh + 36,
      sw * 0.3,
      sh * 0.85,
      c0.left - 18,
      c0.top,
      p
    );
    layX = pt.x;
    layY = pt.y;
  } else if (t < 2450) {
    // Draw horizontal top baseline alignment guide across all 3 card positions
    const p = easeInOutCubic(progressBetween(t, 1150, 2450));
    showGuides = true;
    guideOpacity = Math.min(1, p * 1.4);
    layX = lerp(c0.left - 18, c2.right + 18, p);
    layY = c0.top;
    layClicking = t < 1270;
    layClickSeq = 1;
  } else if (t < 3550) {
    // Snap Card 1 into left-row alignment
    showGuides = true;
    guideOpacity = 1;
    const p = easeOutQuart(progressBetween(t, 2700, 3550));
    c0OffX = lerp(-14, 0, p);
    c0OffY = lerp(18, 0, p);
    if (t < 2700) {
      const mP = easeInOutCubic(progressBetween(t, 2450, 2700));
      layX = lerp(c2.right + 18, c0.left + c0.width * 0.5 + c0OffX, mP);
      layY = lerp(c0.top, c0.top + c0OffY, mP);
      layClickSeq = 1;
    } else {
      layX = c0.left + c0.width * 0.5 + c0OffX;
      layY = c0.top + c0OffY;
      guideLabel = 'row-align: 0px';
      layClicking = t < 2820;
      layClickSeq = 2;
    }
  } else if (t < 4550) {
    // Snap Card 2 into center alignment
    showGuides = true;
    guideOpacity = 1;
    c0OffX = 0;
    c0OffY = 0;
    const p = easeOutQuart(progressBetween(t, 3820, 4550));
    c1OffX = 0;
    c1OffY = lerp(-16, 0, p);
    if (t < 3820) {
      const mP = easeInOutCubic(progressBetween(t, 3550, 3820));
      layX = lerp(c0.left + c0.width * 0.5, c1.left + c1.width * 0.5, mP);
      layY = lerp(c0.top, c1.top + c1OffY, mP);
      layClickSeq = 2;
    } else {
      layX = c1.left + c1.width * 0.5;
      layY = c1.top + c1OffY;
      guideLabel = 'grid-gap: 32px';
      layClicking = t < 3940;
      layClickSeq = 3;
    }
  } else if (t < 5650) {
    // Snap Card 3 into equal horizontal row alignment
    showGuides = true;
    guideOpacity = 1;
    c0OffX = 0;
    c0OffY = 0;
    c1OffX = 0;
    c1OffY = 0;
    const p = easeOutQuart(progressBetween(t, 4820, 5650));
    c2OffX = lerp(14, 0, p);
    c2OffY = lerp(20, 0, p);
    if (t < 4820) {
      const mP = easeInOutCubic(progressBetween(t, 4550, 4820));
      layX = lerp(c1.left + c1.width * 0.5, c2.left + c2.width * 0.5 + c2OffX, mP);
      layY = lerp(c1.top, c2.top + c2OffY, mP);
      layClickSeq = 3;
    } else {
      layX = c2.left + c2.width * 0.5 + c2OffX;
      layY = c2.top + c2OffY;
      guideLabel = '3-col: balanced';
      layClicking = t < 4940;
      layClickSeq = 4;
    }
  } else {
    c0OffX = 0;
    c0OffY = 0;
    c1OffX = 0;
    c1OffY = 0;
    c2OffX = 0;
    c2OffY = 0;
    const fadeP = progressBetween(t, 5650, 6080);
    showGuides = fadeP < 1;
    guideOpacity = 1 - easeOutQuart(fadeP);
    guideLabel = null;
    layX = c2.left + c2.width * 0.5 + lerp(0, 26, easeOutQuart(fadeP)) + exitProgress * 36;
    layY = c2.top - lerp(0, 24, easeOutQuart(fadeP)) - exitProgress * 44;
    layClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 1 — EDUCATION HEADING
  // =========================================================================
  let hX = -32;
  let hY = divider.top;
  let hClicking = false;
  let hClickSeq = 0;
  let dividerProgress = 0;
  let headBoxProgress = 0;
  let showHeadBox = false;
  let headTypedChars = 0;
  let headTyping = false;

  if (t < 920) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 920));
    const pt = quadBezier(
      -34,
      divider.top - 40,
      divider.left * 0.5,
      divider.top - 30,
      divider.left,
      divider.top,
      p
    );
    hX = pt.x;
    hY = pt.y;
  } else if (t < 1420) {
    const p = easeInOutCubic(progressBetween(t, 920, 1420));
    dividerProgress = p;
    hX = lerp(divider.left, divider.right, p);
    hY = divider.top;
    hClicking = t < 1040;
    hClickSeq = 1;
  } else if (t < 1720) {
    dividerProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 1420, 1720));
    hX = lerp(divider.right, heading.left, p);
    hY = lerp(divider.top, heading.top, p);
    hClickSeq = 1;
  } else if (t < 2360) {
    dividerProgress = 1;
    const p = easeInOutCubic(progressBetween(t, 1720, 2360));
    headBoxProgress = p;
    showHeadBox = true;
    hX = lerp(heading.left, heading.right, p);
    hY = lerp(heading.top, heading.bottom, p);
    hClicking = t < 1840;
    hClickSeq = 2;
  } else if (t < 3680) {
    dividerProgress = 1;
    headBoxProgress = 1;
    showHeadBox = true;
    headTyping = true;
    const p = progressBetween(t, 2360, 3680);
    headTypedChars = Math.min(
      HEADING_TEXT.length,
      Math.floor(p * HEADING_TEXT.length) + 1
    );
    hX = lerp(
      heading.left + 8,
      heading.right - 6,
      headTypedChars / HEADING_TEXT.length
    );
    hY = heading.top + heading.height * 0.55;
    hClicking = t < 2480;
    hClickSeq = 3;
  } else {
    dividerProgress = 1;
    headBoxProgress = 1;
    headTypedChars = HEADING_TEXT.length;
    showHeadBox = t < 3880;
    const restP = easeOutQuart(progressBetween(t, 3680, 4120));
    hX = lerp(heading.right - 6, heading.right + 30, restP) - exitProgress * 46;
    hY = lerp(heading.top + heading.height * 0.55, heading.top - 16, restP) - exitProgress * 36;
    hClicking = t >= 3840 && t < 3960;
    hClickSeq = t >= 3840 ? 4 : 3;
  }

  // =========================================================================
  // HELPER FOR CARD CREATION CURSORS (Cursors 2, 4, 6)
  // =========================================================================
  function evalCardCreator(
    rect: RelRect,
    offX: number,
    offY: number,
    entryX: number,
    entryY: number,
    arcX: number,
    arcY: number,
    startMoveEnd: number,
    dragEnd: number,
    fillEnd: number,
    exitDirX: number,
    exitDirY: number
  ) {
    const left = rect.left + offX;
    const top = rect.top + offY;
    const right = rect.right + offX;
    const bottom = rect.bottom + offY;

    let x = entryX;
    let y = entryY;
    let clicking = false;
    let clickSeq = 0;
    let frameProgress = 0;
    let showFrame = false;
    let surfaceOpacity = 0;

    if (t < startMoveEnd) {
      const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, startMoveEnd));
      const pt = quadBezier(entryX, entryY, arcX, arcY, left, top, p);
      x = pt.x;
      y = pt.y;
    } else if (t < dragEnd) {
      const p = easeInOutCubic(progressBetween(t, startMoveEnd, dragEnd));
      frameProgress = p;
      showFrame = true;
      x = lerp(left, right, p);
      y = lerp(top, bottom, p);
      clicking = t < startMoveEnd + 130;
      clickSeq = 1;
    } else if (t < fillEnd) {
      frameProgress = 1;
      showFrame = true;
      const p = easeOutQuart(progressBetween(t, dragEnd, fillEnd));
      surfaceOpacity = p;
      x = lerp(right, left + rect.width * 0.5, p);
      y = lerp(bottom, top + rect.height * 0.35, p);
      clicking = t < dragEnd + 120;
      clickSeq = 2;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      showFrame = t < fillEnd + 220;
      const settleP = easeOutQuart(progressBetween(t, fillEnd, fillEnd + 420));
      x =
        lerp(left + rect.width * 0.5, left + rect.width * 0.16, settleP) +
        exitProgress * exitDirX;
      y =
        lerp(top + rect.height * 0.35, top - 20, settleP) +
        exitProgress * exitDirY;
      clicking = t >= fillEnd + 180 && t < fillEnd + 300;
      clickSeq = t >= fillEnd + 180 ? 3 : 2;
    }

    return {
      x,
      y,
      clicking,
      clickSeq,
      frameProgress,
      showFrame,
      surfaceOpacity,
    };
  }

  // Cursor 2 — SSLC Card
  const sslcCard = evalCardCreator(
    c0,
    c0OffX,
    c0OffY,
    -36,
    sh * 0.48,
    c0.left * 0.5,
    c0.top - 52,
    980,
    2280,
    3020,
    -48,
    -34
  );

  // Cursor 4 — HSC Card
  const hscCard = evalCardCreator(
    c1,
    c1OffX,
    c1OffY,
    sw * 0.48,
    -36,
    c1.left + c1.width * 0.3,
    c1.top * 0.45,
    1080,
    2420,
    3180,
    -12,
    -52
  );

  // Cursor 6 — B.Tech Card
  const btechCard = evalCardCreator(
    c2,
    c2OffX,
    c2OffY,
    sw + 36,
    sh * 0.32,
    c2.right + 20,
    c2.top - 48,
    1040,
    2360,
    3120,
    54,
    -28
  );

  // =========================================================================
  // HELPER FOR CARD INFO CURSORS (Cursors 3, 5, 7)
  // =========================================================================
  function evalCardInfo(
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
    rows: number,
    exitDirX: number,
    exitDirY: number
  ) {
    const left = rect.left + offX + 26;
    const right = rect.right + offX - 26;
    const top = rect.top + offY + 34;
    const bottom = rect.bottom + offY - 34;

    let x = entryX;
    let y = entryY;
    let clicking = false;
    let clickSeq = 0;
    let infoProgress = 0;
    let typingActive = false;

    if (t < arriveTime) {
      const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, arriveTime));
      const pt = quadBezier(entryX, entryY, arcX, arcY, left, top, p);
      x = pt.x;
      y = pt.y;
    } else if (t < typeStart) {
      // Hover & inspect card interior while its container finishes forming
      const p = progressBetween(t, arriveTime, typeStart);
      x = left + Math.sin(p * Math.PI * 2) * 14;
      y = top + Math.cos(p * Math.PI * 2) * 6;
      clickSeq = 0;
    } else if (t < typeEnd) {
      const p = progressBetween(t, typeStart, typeEnd);
      infoProgress = p;
      typingActive = true;
      const exactRow = p * rows;
      const rowIdx = Math.min(rows - 1, Math.floor(exactRow));
      const rowP = exactRow - rowIdx;
      x = lerp(left, right - 12, clamp01(rowP));
      y = lerp(top, bottom, (rowIdx + 0.35) / rows);
      clicking = rowP < 0.14;
      clickSeq = 1 + rowIdx;
    } else {
      infoProgress = 1;
      const restP = easeOutQuart(progressBetween(t, typeEnd, typeEnd + 360));
      x = lerp(right - 12, right + 14, restP) + exitProgress * exitDirX;
      y = lerp(bottom, bottom + 22, restP) + exitProgress * exitDirY;
      clickSeq = 1 + rows;
    }

    return { x, y, clicking, clickSeq, infoProgress, typingActive };
  }

  // Cursor 3 — SSLC Info
  const sslcInfo = evalCardInfo(
    c0,
    c0OffX,
    c0OffY,
    -36,
    sh * 0.88,
    c0.left * 0.7,
    c0.bottom + 24,
    1450,
    2400,
    5050,
    4,
    -42,
    44
  );

  // Cursor 5 — HSC Info
  const hscInfo = evalCardInfo(
    c1,
    c1OffX,
    c1OffY,
    sw * 0.34,
    sh + 36,
    c1.left - 30,
    c1.bottom + 42,
    1520,
    2520,
    5220,
    4,
    -18,
    52
  );

  // Cursor 7 — B.Tech Info (5 rows including Information Technology specialization)
  const btechInfo = evalCardInfo(
    c2,
    c2OffX,
    c2OffY,
    sw + 36,
    sh * 0.86,
    c2.right + 24,
    c2.bottom + 20,
    1480,
    2480,
    5460,
    5,
    48,
    46
  );

  // =========================================================================
  // CURSOR 9 — TYPOGRAPHY & ACCENT STYLING
  // =========================================================================
  let typeX = sw * 0.2;
  let typeY = -36;
  let typeClicking = false;
  let typeClickSeq = 0;
  let headingTypography = 0;
  let showHeadingTypeGuide = false;
  let c0Type = 0;
  let c1Type = 0;
  let c2Type = 0;

  if (t < 1500) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1500));
    const pt = quadBezier(
      sw * 0.18,
      -34,
      heading.left - 40,
      heading.top * 0.6,
      heading.left,
      heading.top + heading.height * 0.45,
      p
    );
    typeX = pt.x;
    typeY = pt.y;
  } else if (t < 3150) {
    // Sweep across Education heading upgrading display scale & color
    const p = easeInOutCubic(progressBetween(t, 2350, 3150));
    headingTypography = p;
    showHeadingTypeGuide = t >= 2350 && t < 3120;
    typeX = lerp(heading.left, heading.right + 8, p);
    typeY = heading.top + heading.height * 0.45;
    typeClicking = t >= 2350 && t < 2480;
    typeClickSeq = t >= 2350 ? 1 : 0;
  } else if (t < 4300) {
    // Style Card 1 typography
    headingTypography = 1;
    const p = easeInOutCubic(progressBetween(t, 3450, 4300));
    c0Type = p;
    if (t < 3450) {
      const mP = easeInOutCubic(progressBetween(t, 3150, 3450));
      typeX = lerp(heading.right + 8, c0.left + c0OffX + 24, mP);
      typeY = lerp(heading.top + heading.height * 0.45, c0.top + c0OffY + 56, mP);
      typeClickSeq = 1;
    } else {
      typeX = lerp(c0.left + c0OffX + 24, c0.right + c0OffX - 24, p);
      typeY = lerp(c0.top + c0OffY + 56, c0.bottom + c0OffY - 42, p);
      typeClicking = t < 3570;
      typeClickSeq = 2;
    }
  } else if (t < 5350) {
    // Style Card 2 typography
    headingTypography = 1;
    c0Type = 1;
    const p = easeInOutCubic(progressBetween(t, 4550, 5350));
    c1Type = p;
    if (t < 4550) {
      const mP = easeInOutCubic(progressBetween(t, 4300, 4550));
      typeX = lerp(c0.right + c0OffX - 24, c1.left + c1OffX + 24, mP);
      typeY = lerp(c0.bottom + c0OffY - 42, c1.top + c1OffY + 56, mP);
      typeClickSeq = 2;
    } else {
      typeX = lerp(c1.left + c1OffX + 24, c1.right + c1OffX - 24, p);
      typeY = lerp(c1.top + c1OffY + 56, c1.bottom + c1OffY - 42, p);
      typeClicking = t < 4670;
      typeClickSeq = 3;
    }
  } else if (t < 6320) {
    // Style Card 3 typography (B.Tech + Information Technology teal accent)
    headingTypography = 1;
    c0Type = 1;
    c1Type = 1;
    const p = easeInOutCubic(progressBetween(t, 5580, 6320));
    c2Type = p;
    if (t < 5580) {
      const mP = easeInOutCubic(progressBetween(t, 5350, 5580));
      typeX = lerp(c1.right + c1OffX - 24, c2.left + c2OffX + 24, mP);
      typeY = lerp(c1.bottom + c1OffY - 42, c2.top + c2OffY + 56, mP);
      typeClickSeq = 3;
    } else {
      typeX = lerp(c2.left + c2OffX + 24, c2.right + c2OffX - 24, p);
      typeY = lerp(c2.top + c2OffY + 56, c2.bottom + c2OffY - 42, p);
      typeClicking = t < 5700;
      typeClickSeq = 4;
    }
  } else {
    headingTypography = 1;
    c0Type = 1;
    c1Type = 1;
    c2Type = 1;
    typeX = c2.right - 16 + exitProgress * 42;
    typeY = c2.bottom - 20 + exitProgress * 36;
    typeClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 10 — FINAL SPACING & VISUAL REFINEMENT
  // =========================================================================
  let refX = sw * 0.8;
  let refY = -36;
  let refClicking = false;
  let refClickSeq = 0;
  let c0Ref = 0;
  let c1Ref = 0;
  let c2Ref = 0;
  let sectionRefineProgress = 0;

  if (t < 1750) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1750));
    const pt = quadBezier(
      sw * 0.82,
      -34,
      sw * 0.88,
      divider.top + 10,
      c2.right + 16,
      divider.top,
      p
    );
    refX = pt.x;
    refY = pt.y;
  } else if (t < 3300) {
    // Sweep subtle top section rule / spacing check from right back to Card 1
    const p = easeInOutCubic(progressBetween(t, 1750, 3300));
    sectionRefineProgress = p * 0.35;
    const pt = quadBezier(
      c2.right + 16,
      divider.top,
      sw * 0.5,
      divider.top - 18,
      c0.left,
      c0.bottom + 14,
      p
    );
    refX = pt.x;
    refY = pt.y;
    refClicking = t < 1880;
    refClickSeq = 1;
  } else if (t < 4550) {
    // Refine Card 1 borders, corner ticks & glow
    const p = easeOutQuart(progressBetween(t, 3300, 4550));
    c0Ref = p;
    sectionRefineProgress = 0.35 + p * 0.2;
    refX = lerp(c0.left + c0OffX, c0.right + c0OffX, p);
    refY = c0.bottom + c0OffY + Math.sin(p * Math.PI) * -10;
    refClicking = t < 3420;
    refClickSeq = 2;
  } else if (t < 5620) {
    // Refine Card 2 borders, corner ticks & glow
    c0Ref = 1;
    const p = easeOutQuart(progressBetween(t, 4550, 5620));
    c1Ref = p;
    sectionRefineProgress = 0.55 + p * 0.2;
    refX = lerp(c1.left + c1OffX, c1.right + c1OffX, p);
    refY = c1.bottom + c1OffY + Math.sin(p * Math.PI) * -10;
    refClicking = t < 4670;
    refClickSeq = 3;
  } else if (t < 6620) {
    // Refine Card 3 borders, corner ticks & final section polish
    c0Ref = 1;
    c1Ref = 1;
    const p = easeOutQuart(progressBetween(t, 5620, 6620));
    c2Ref = p;
    sectionRefineProgress = 0.75 + p * 0.25;
    refX = lerp(c2.left + c2OffX, c2.right + c2OffX, p);
    refY = c2.bottom + c2OffY + Math.sin(p * Math.PI) * -10;
    refClicking = t < 5740 || (t >= 6480 && t < 6600);
    refClickSeq = t >= 6480 ? 5 : 4;
  } else {
    c0Ref = 1;
    c1Ref = 1;
    c2Ref = 1;
    sectionRefineProgress = 1;
    refX = c2.right + 14 + exitProgress * 50;
    refY = c2.bottom + 10 + exitProgress * 44;
    refClickSeq = 5;
  }

  const cursors: EducationCursorState[] = [
    {
      id: 'eduHeading',
      label: 'Heading',
      color: '#7AA2F7',
      x: hX,
      y: hY,
      opacity: cursorOpacity,
      clicking: hClicking,
      clickSeq: hClickSeq,
    },
    {
      id: 'sslcCard',
      label: 'SSLC Card',
      color: '#7BD88F',
      x: sslcCard.x,
      y: sslcCard.y,
      opacity: cursorOpacity,
      clicking: sslcCard.clicking,
      clickSeq: sslcCard.clickSeq,
    },
    {
      id: 'sslcInfo',
      label: 'SSLC Info',
      color: '#56D3C4',
      x: sslcInfo.x,
      y: sslcInfo.y,
      opacity: cursorOpacity,
      clicking: sslcInfo.clicking,
      clickSeq: sslcInfo.clickSeq,
    },
    {
      id: 'hscCard',
      label: 'HSC Card',
      color: '#F28482',
      x: hscCard.x,
      y: hscCard.y,
      opacity: cursorOpacity,
      clicking: hscCard.clicking,
      clickSeq: hscCard.clickSeq,
    },
    {
      id: 'hscInfo',
      label: 'HSC Info',
      color: '#E9C46A',
      x: hscInfo.x,
      y: hscInfo.y,
      opacity: cursorOpacity,
      clicking: hscInfo.clicking,
      clickSeq: hscInfo.clickSeq,
    },
    {
      id: 'btechCard',
      label: 'B.Tech Card',
      color: '#BB9AF7',
      x: btechCard.x,
      y: btechCard.y,
      opacity: cursorOpacity,
      clicking: btechCard.clicking,
      clickSeq: btechCard.clickSeq,
    },
    {
      id: 'btechInfo',
      label: 'B.Tech Info',
      color: '#7AA2F7',
      x: btechInfo.x,
      y: btechInfo.y,
      opacity: cursorOpacity,
      clicking: btechInfo.clicking,
      clickSeq: btechInfo.clickSeq,
    },
    {
      id: 'eduLayout',
      label: 'Card Layout',
      color: '#A3E635',
      x: layX,
      y: layY,
      opacity: cursorOpacity,
      clicking: layClicking,
      clickSeq: layClickSeq,
    },
    {
      id: 'eduTypography',
      label: 'Typography',
      color: '#F28482',
      x: typeX,
      y: typeY,
      opacity: cursorOpacity,
      clicking: typeClicking,
      clickSeq: typeClickSeq,
    },
    {
      id: 'eduRefine',
      label: 'Final Refine',
      color: '#F4A261',
      x: refX,
      y: refY,
      opacity: cursorOpacity,
      clicking: refClicking,
      clickSeq: refClickSeq,
    },
  ];

  return {
    status: 'building',
    cursors,
    heading: {
      dividerProgress,
      boxProgress: headBoxProgress,
      showBox: showHeadBox,
      typedChars: headTypedChars,
      typingActive: headTyping,
      typographyProgress: headingTypography,
      showTypeGuide: showHeadingTypeGuide,
    },
    cards: [
      {
        frameProgress: sslcCard.frameProgress,
        showFrame: sslcCard.showFrame,
        surfaceOpacity: sslcCard.surfaceOpacity,
        infoProgress: sslcInfo.infoProgress,
        typingActive: sslcInfo.typingActive,
        typographyProgress: c0Type,
        refineProgress: c0Ref,
        offsetX: c0OffX,
        offsetY: c0OffY,
        frameDimensions: {
          width: Math.round(c0.width * sslcCard.frameProgress),
          height: Math.round(c0.height * sslcCard.frameProgress),
        },
      },
      {
        frameProgress: hscCard.frameProgress,
        showFrame: hscCard.showFrame,
        surfaceOpacity: hscCard.surfaceOpacity,
        infoProgress: hscInfo.infoProgress,
        typingActive: hscInfo.typingActive,
        typographyProgress: c1Type,
        refineProgress: c1Ref,
        offsetX: c1OffX,
        offsetY: c1OffY,
        frameDimensions: {
          width: Math.round(c1.width * hscCard.frameProgress),
          height: Math.round(c1.height * hscCard.frameProgress),
        },
      },
      {
        frameProgress: btechCard.frameProgress,
        showFrame: btechCard.showFrame,
        surfaceOpacity: btechCard.surfaceOpacity,
        infoProgress: btechInfo.infoProgress,
        typingActive: btechInfo.typingActive,
        typographyProgress: c2Type,
        refineProgress: c2Ref,
        offsetX: c2OffX,
        offsetY: c2OffY,
        frameDimensions: {
          width: Math.round(c2.width * btechCard.frameProgress),
          height: Math.round(c2.height * btechCard.frameProgress),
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

export function useEducationBuilder(
  anchorsRef: React.RefObject<EducationAnchors>
): {
  state: EducationBuilderState;
  triggerBuild: () => void;
} {
  const [state, setState] = useState<EducationBuilderState>(() =>
    createIdleState()
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const layoutRef = useRef<MeasuredEducation | null>(null);

  const triggerBuild = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureEducation(anchorsRef.current);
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
        layoutRef.current = measureEducation(anchorsRef.current);
      }

      if (layoutRef.current) {
        const next = evaluateEducationTimeline(elapsed, layoutRef.current);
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
        layoutRef.current = measureEducation(anchorsRef.current);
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
