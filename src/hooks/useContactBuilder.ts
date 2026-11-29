import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ContactAnchors,
  ContactBuilderState,
  ContactChannelBuildState,
  ContactCursorState,
  ContactFormBuildState,
} from '../types/contact';

const HEADING_TEXT = 'Get In Touch';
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

interface MeasuredContact {
  sw: number;
  sh: number;
  heading: RelRect;
  channels: [RelRect, RelRect, RelRect];
  form: RelRect;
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

function measureContact(anchors: ContactAnchors): MeasuredContact {
  const secRect = anchors.section?.getBoundingClientRect();
  const originLeft = secRect?.left ?? 0;
  const originTop = secRect?.top ?? 0;
  const sw = secRect?.width || window.innerWidth || 1440;
  const sh = secRect?.height || window.innerHeight || 960;

  const containerW = Math.min(1060, sw - 96);
  const leftEdge = (sw - containerW) / 2;
  const leftW = containerW * 0.42;
  const rightX = leftEdge + leftW + 32;
  const rightW = containerW - leftW - 32;

  const heading = relRectOf(anchors.heading, originLeft, originTop, {
    left: sw * 0.5 - 150,
    top: 64,
    right: sw * 0.5 + 150,
    bottom: 124,
    width: 300,
    height: 60,
  });

  const channels = [0, 1, 2].map((idx) =>
    relRectOf(anchors.channels[idx], originLeft, originTop, {
      left: leftEdge,
      top: 174 + idx * 144,
      right: leftEdge + leftW,
      bottom: 174 + idx * 144 + 124,
      width: leftW,
      height: 124,
    })
  ) as [RelRect, RelRect, RelRect];

  const form = relRectOf(anchors.form, originLeft, originTop, {
    left: rightX,
    top: 174,
    right: rightX + rightW,
    bottom: 586,
    width: rightW,
    height: 412,
  });

  return { sw, sh, heading, channels, form };
}

function createEmptyChannel(): ContactChannelBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    infoProgress: 0,
    infoTyping: false,
    logoProgress: 0,
    styleProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createEmptyForm(): ContactFormBuildState {
  return {
    frameProgress: 0,
    showFrame: false,
    surfaceOpacity: 0,
    nameEmailProgress: 0,
    messageProgress: 0,
    buttonProgress: 0,
    refineProgress: 0,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 0, height: 0 },
  };
}

function createIdleState(): ContactBuilderState {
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
    channels: [createEmptyChannel(), createEmptyChannel(), createEmptyChannel()],
    form: createEmptyForm(),
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 0,
    allDone: false,
  };
}

function createCompletedState(): ContactBuilderState {
  const doneChannel = (): ContactChannelBuildState => ({
    frameProgress: 1,
    showFrame: false,
    surfaceOpacity: 1,
    infoProgress: 1,
    infoTyping: false,
    logoProgress: 1,
    styleProgress: 1,
    offsetX: 0,
    offsetY: 0,
    frameDimensions: { width: 420, height: 124 },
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
    channels: [doneChannel(), doneChannel(), doneChannel()],
    form: {
      frameProgress: 1,
      showFrame: false,
      surfaceOpacity: 1,
      nameEmailProgress: 1,
      messageProgress: 1,
      buttonProgress: 1,
      refineProgress: 1,
      offsetX: 0,
      offsetY: 0,
      frameDimensions: { width: 580, height: 412 },
    },
    layoutGuides: {
      visible: false,
      opacity: 0,
      label: null,
    },
    sectionRefineProgress: 1,
    allDone: true,
  };
}

function evaluateContactTimeline(
  t: number,
  m: MeasuredContact
): ContactBuilderState {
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

  const { sw, sh, heading, channels, form } = m;

  // =========================================================================
  // CURSOR 10 — SEND MAIL BUTTON & FINAL STYLING (also snaps final alignment)
  // =========================================================================
  const initChanOff: [number, number][] = [
    [-14, 10],
    [-12, -8],
    [-14, 10],
  ];
  const chanOffX = initChanOff.map(([x]) => x);
  const chanOffY = initChanOff.map(([, y]) => y);
  let formOffX = 16;
  let formOffY = 10;

  let btnX = sw * 0.85;
  let btnY = sh + 36;
  let btnClicking = false;
  let btnClickSeq = 0;
  let buttonProgress = 0;
  let formRefine = 0;
  let showGuides = false;
  let guideOpacity = 0;
  let guideLabel: string | null = null;
  let sectionRefineProgress = 0;

  const btnLeft = form.left + 32;
  const btnRight = form.right - 32;
  const btnYTarget = form.bottom - 44;

  if (t < 2450) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 2450));
    const pt = quadBezier(
      sw * 0.86,
      sh + 36,
      form.right + 28,
      sh * 0.72,
      btnLeft,
      btnYTarget,
      p
    );
    btnX = pt.x;
    btnY = pt.y;
  } else if (t < 4350) {
    // Draw & activate the Send Mail button
    const p = easeOutQuart(progressBetween(t, 2450, 4350));
    buttonProgress = p;
    sectionRefineProgress = p * 0.35;
    btnX = lerp(btnLeft, btnRight, p);
    btnY = btnYTarget + Math.sin(p * Math.PI * 2) * 3;
    btnClicking = t < 2600 || (t >= 4120 && t < 4260);
    btnClickSeq = t >= 4120 ? 2 : 1;
  } else if (t < 6580) {
    // Final alignment & visual polish across links + form
    buttonProgress = 1;
    showGuides = t < 6360;
    guideOpacity = t < 6060 ? 1 : 1 - progressBetween(t, 6060, 6360);
    const rp = easeOutQuart(progressBetween(t, 4350, 6580));
    formRefine = rp;
    sectionRefineProgress = 0.35 + rp * 0.65;
    for (let i = 0; i < 3; i++) {
      chanOffX[i] = lerp(initChanOff[i][0], 0, rp);
      chanOffY[i] = lerp(initChanOff[i][1], 0, rp);
    }
    formOffX = lerp(16, 0, rp);
    formOffY = lerp(10, 0, rp);
    btnX = lerp(channels[0].left, form.right, rp);
    btnY = lerp(channels[2].bottom, form.bottom, rp);
    guideLabel = t < 6260 ? 'contact: aligned' : null;
    btnClicking = t < 4500 || (t >= 6420 && t < 6560);
    btnClickSeq = t >= 6420 ? 4 : 3;
  } else {
    buttonProgress = 1;
    formRefine = 1;
    sectionRefineProgress = 1;
    for (let i = 0; i < 3; i++) {
      chanOffX[i] = 0;
      chanOffY[i] = 0;
    }
    formOffX = 0;
    formOffY = 0;
    showGuides = false;
    guideOpacity = 0;
    guideLabel = null;
    btnX = form.right + 14 + exitProgress * 46;
    btnY = form.bottom + 12 + exitProgress * 42;
    btnClickSeq = 4;
  }

  // =========================================================================
  // CURSOR 1 — CONTACT SECTION HEADING ("Get In Touch")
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
  } else if (t < 3380) {
    headBoxProgress = 1;
    showHeadBox = true;
    headTyping = true;
    const p = progressBetween(t, 1720, 3380);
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
    headStyled = t >= 3520;
    showHeadBox = t < 3700;
    const restP = easeOutQuart(progressBetween(t, 3380, 3920));
    hX = lerp(heading.right - 6, heading.right + 30, restP) + exitProgress * 36;
    hY =
      lerp(heading.top + heading.height * 0.54, heading.top - 14, restP) -
      exitProgress * 46;
    hClicking = t >= 3640 && t < 3760;
    hClickSeq = t >= 3640 ? 3 : 2;
  }

  // =========================================================================
  // CURSORS 2, 4, 6 — GMAIL / LINKEDIN / GITHUB CONTACT INFO
  // CURSORS 3, 5, 7 — GMAIL / LINKEDIN / GITHUB LOGOS & STYLING
  // =========================================================================
  const infoCfgs = [
    {
      entryX: -36,
      entryY: channels[0].top - 30,
      arcX: channels[0].left * 0.45,
      arcY: channels[0].top - 22,
      arrive: 960,
      dragEnd: 2120,
      typeEnd: 4160,
      exitDx: -50,
      exitDy: -28,
    },
    {
      entryX: -36,
      entryY: channels[1].top + 22,
      arcX: channels[1].left * 0.4,
      arcY: channels[1].top - 16,
      arrive: 1080,
      dragEnd: 2260,
      typeEnd: 4320,
      exitDx: -48,
      exitDy: 8,
    },
    {
      entryX: -36,
      entryY: sh * 0.9,
      arcX: channels[2].left * 0.45,
      arcY: channels[2].bottom + 24,
      arrive: 1180,
      dragEnd: 2400,
      typeEnd: 4480,
      exitDx: -46,
      exitDy: 40,
    },
  ];

  const logoCfgs = [
    {
      entryX: sw * 0.16,
      entryY: -36,
      arcX: channels[0].left + 12,
      arcY: channels[0].top * 0.55,
      arrive: 1460,
      logoEnd: 3480,
      styleEnd: 5560,
      exitDx: -36,
      exitDy: -42,
    },
    {
      entryX: sw * 0.24,
      entryY: -36,
      arcX: channels[1].left + 44,
      arcY: channels[0].bottom,
      arrive: 1620,
      logoEnd: 3680,
      styleEnd: 5760,
      exitDx: -28,
      exitDy: -20,
    },
    {
      entryX: sw * 0.18,
      entryY: sh + 36,
      arcX: channels[2].left + 18,
      arcY: channels[2].bottom + 36,
      arrive: 1740,
      logoEnd: 3860,
      styleEnd: 5960,
      exitDx: -32,
      exitDy: 44,
    },
  ];

  const infoResults = channels.map((rect, idx) => {
    const cfg = infoCfgs[idx];
    const left = rect.left + chanOffX[idx];
    const top = rect.top + chanOffY[idx];
    const right = rect.right + chanOffX[idx];
    const bottom = rect.bottom + chanOffY[idx];

    let x = cfg.entryX;
    let y = cfg.entryY;
    let clicking = false;
    let clickSeq = 0;
    let frameProgress = 0;
    let showFrame = false;
    let surfaceOpacity = 0;
    let infoProgress = 0;
    let infoTyping = false;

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
    } else if (t < cfg.typeEnd) {
      frameProgress = 1;
      surfaceOpacity = 1;
      showFrame = t < cfg.dragEnd + 340;
      infoTyping = true;
      const p = progressBetween(t, cfg.dragEnd, cfg.typeEnd);
      infoProgress = p;
      x = lerp(left + 96, right - 34, p);
      y = top + rect.height * (p < 0.35 ? 0.36 : 0.64);
      clicking = t < cfg.dragEnd + 120;
      clickSeq = 2;
    } else {
      frameProgress = 1;
      surfaceOpacity = 1;
      infoProgress = 1;
      const restP = easeOutQuart(
        progressBetween(t, cfg.typeEnd, cfg.typeEnd + 360)
      );
      x = lerp(right - 34, left - 18, restP) + exitProgress * cfg.exitDx;
      y =
        lerp(top + rect.height * 0.64, top + 16, restP) +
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
      infoProgress,
      infoTyping,
    };
  });

  const logoResults = channels.map((rect, idx) => {
    const cfg = logoCfgs[idx];
    const left = rect.left + chanOffX[idx];
    const top = rect.top + chanOffY[idx];
    const right = rect.right + chanOffX[idx];
    const logoCx = left + 46;
    const logoCy = top + rect.height * 0.5;

    let x = cfg.entryX;
    let y = cfg.entryY;
    let clicking = false;
    let clickSeq = 0;
    let logoProgress = 0;
    let styleProgress = 0;

    if (t < cfg.arrive) {
      const p = easeInOutCubic(
        progressBetween(t, INITIAL_EMPTY_BEAT_MS, cfg.arrive)
      );
      const pt = quadBezier(
        cfg.entryX,
        cfg.entryY,
        cfg.arcX,
        cfg.arcY,
        logoCx,
        logoCy,
        p
      );
      x = pt.x;
      y = pt.y;
    } else if (t < cfg.logoEnd) {
      const p = easeOutQuart(progressBetween(t, cfg.arrive, cfg.logoEnd));
      logoProgress = p;
      x = logoCx + Math.sin(p * Math.PI * 2) * 10;
      y = logoCy + Math.cos(p * Math.PI * 2) * 8;
      clicking = t < cfg.arrive + 140;
      clickSeq = 1;
    } else if (t < cfg.styleEnd) {
      logoProgress = 1;
      const p = easeOutQuart(progressBetween(t, cfg.logoEnd, cfg.styleEnd));
      styleProgress = p;
      x = lerp(logoCx, right - 18, p);
      y = top + 12;
      clicking = t < cfg.logoEnd + 130;
      clickSeq = 2;
    } else {
      logoProgress = 1;
      styleProgress = 1;
      const restP = easeOutQuart(
        progressBetween(t, cfg.styleEnd, cfg.styleEnd + 340)
      );
      x = lerp(right - 18, right + 10, restP) + exitProgress * cfg.exitDx;
      y = lerp(top + 12, top - 6, restP) + exitProgress * cfg.exitDy;
      clickSeq = 2;
    }

    return { x, y, clicking, clickSeq, logoProgress, styleProgress };
  });

  // =========================================================================
  // CURSOR 8 — NAME AND EMAIL INPUT FIELDS (+ form container frame)
  // =========================================================================
  const fLeft = form.left + formOffX;
  const fTop = form.top + formOffY;
  const fRight = form.right + formOffX;
  const fBottom = form.bottom + formOffY;

  let inpX = sw + 36;
  let inpY = form.top - 24;
  let inpClicking = false;
  let inpClickSeq = 0;
  let formFrameProgress = 0;
  let showFormFrame = false;
  let formSurfaceOpacity = 0;
  let nameEmailProgress = 0;

  if (t < 1020) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1020));
    const pt = quadBezier(
      sw + 36,
      form.top - 28,
      form.right + 16,
      form.top - 34,
      fLeft,
      fTop,
      p
    );
    inpX = pt.x;
    inpY = pt.y;
  } else if (t < 2280) {
    const p = easeInOutCubic(progressBetween(t, 1020, 2280));
    formFrameProgress = p;
    showFormFrame = true;
    formSurfaceOpacity = Math.max(0, (p - 0.35) / 0.65);
    inpX = lerp(fLeft, fRight, p);
    inpY = lerp(fTop, fBottom, p);
    inpClicking = t < 1160;
    inpClickSeq = 1;
  } else if (t < 4620) {
    formFrameProgress = 1;
    formSurfaceOpacity = 1;
    showFormFrame = t < 2620;
    const p = easeOutQuart(progressBetween(t, 2280, 4620));
    nameEmailProgress = p;
    // First Name input, then Email input below
    const onEmail = p > 0.5;
    const localP = onEmail ? (p - 0.5) * 2 : p * 2;
    inpX = lerp(fLeft + 32, fRight - 36, localP);
    inpY = fTop + (onEmail ? 156 : 74);
    inpClicking = t < 2410 || (t >= 3440 && t < 3570);
    inpClickSeq = onEmail ? 3 : 2;
  } else {
    formFrameProgress = 1;
    formSurfaceOpacity = 1;
    nameEmailProgress = 1;
    const restP = easeOutQuart(progressBetween(t, 4620, 4980));
    inpX = lerp(fRight - 36, fRight + 14, restP) + exitProgress * 46;
    inpY = lerp(fTop + 156, fTop + 42, restP) - exitProgress * 30;
    inpClickSeq = 3;
  }

  // =========================================================================
  // CURSOR 9 — MESSAGE TEXT AREA
  // =========================================================================
  let msgX = sw + 36;
  let msgY = form.top + form.height * 0.65;
  let msgClicking = false;
  let msgClickSeq = 0;
  let messageProgress = 0;

  const msgLeft = fLeft + 32;
  const msgRight = fRight - 36;
  const msgTop = fTop + 228;
  const msgBottom = fBottom - 96;

  if (t < 1920) {
    const p = easeInOutCubic(progressBetween(t, INITIAL_EMPTY_BEAT_MS, 1920));
    const pt = quadBezier(
      sw + 36,
      form.bottom - 60,
      form.right + 28,
      form.top + form.height * 0.55,
      msgLeft,
      msgTop,
      p
    );
    msgX = pt.x;
    msgY = pt.y;
  } else if (t < 2620) {
    const p = progressBetween(t, 1920, 2620);
    msgX = msgLeft + Math.sin(p * Math.PI * 2) * 14;
    msgY = msgTop + Math.cos(p * Math.PI * 2) * 5;
  } else if (t < 5280) {
    const p = easeOutQuart(progressBetween(t, 2620, 5280));
    messageProgress = p;
    msgX = lerp(msgLeft, msgRight, p);
    msgY = lerp(msgTop, msgBottom, p);
    msgClicking = t < 2760;
    msgClickSeq = 1;
  } else {
    messageProgress = 1;
    const restP = easeOutQuart(progressBetween(t, 5280, 5640));
    msgX = lerp(msgRight, fRight + 18, restP) + exitProgress * 48;
    msgY = lerp(msgBottom, msgBottom - 16, restP) + exitProgress * 18;
    msgClickSeq = 1;
  }

  const cursors: ContactCursorState[] = [
    {
      id: 'contactHeading',
      label: 'Heading',
      color: '#7AA2F7',
      x: hX,
      y: hY,
      opacity: cursorOpacity,
      clicking: hClicking,
      clickSeq: hClickSeq,
    },
    {
      id: 'gmailInfo',
      label: 'Gmail Info',
      color: '#EA4335',
      x: infoResults[0].x,
      y: infoResults[0].y,
      opacity: cursorOpacity,
      clicking: infoResults[0].clicking,
      clickSeq: infoResults[0].clickSeq,
    },
    {
      id: 'gmailLogo',
      label: 'Gmail Logo',
      color: '#FBBC05',
      x: logoResults[0].x,
      y: logoResults[0].y,
      opacity: cursorOpacity,
      clicking: logoResults[0].clicking,
      clickSeq: logoResults[0].clickSeq,
    },
    {
      id: 'linkedinInfo',
      label: 'LinkedIn Info',
      color: '#0A66C2',
      x: infoResults[1].x,
      y: infoResults[1].y,
      opacity: cursorOpacity,
      clicking: infoResults[1].clicking,
      clickSeq: infoResults[1].clickSeq,
    },
    {
      id: 'linkedinLogo',
      label: 'LinkedIn Logo',
      color: '#38BDF8',
      x: logoResults[1].x,
      y: logoResults[1].y,
      opacity: cursorOpacity,
      clicking: logoResults[1].clicking,
      clickSeq: logoResults[1].clickSeq,
    },
    {
      id: 'githubInfo',
      label: 'GitHub Info',
      color: '#E5E7EB',
      x: infoResults[2].x,
      y: infoResults[2].y,
      opacity: cursorOpacity,
      clicking: infoResults[2].clicking,
      clickSeq: infoResults[2].clickSeq,
    },
    {
      id: 'githubLogo',
      label: 'GitHub Logo',
      color: '#BB9AF7',
      x: logoResults[2].x,
      y: logoResults[2].y,
      opacity: cursorOpacity,
      clicking: logoResults[2].clicking,
      clickSeq: logoResults[2].clickSeq,
    },
    {
      id: 'formInputs',
      label: 'Name & Email',
      color: '#7BD88F',
      x: inpX,
      y: inpY,
      opacity: cursorOpacity,
      clicking: inpClicking,
      clickSeq: inpClickSeq,
    },
    {
      id: 'formMessage',
      label: 'Message Area',
      color: '#56D3C4',
      x: msgX,
      y: msgY,
      opacity: cursorOpacity,
      clicking: msgClicking,
      clickSeq: msgClickSeq,
    },
    {
      id: 'formSubmit',
      label: 'Send Mail',
      color: '#F4A261',
      x: btnX,
      y: btnY,
      opacity: cursorOpacity,
      clicking: btnClicking,
      clickSeq: btnClickSeq,
    },
  ];

  const channelStates = infoResults.map((res, idx): ContactChannelBuildState => ({
    frameProgress: res.frameProgress,
    showFrame: res.showFrame,
    surfaceOpacity: res.surfaceOpacity,
    infoProgress: res.infoProgress,
    infoTyping: res.infoTyping,
    logoProgress: logoResults[idx].logoProgress,
    styleProgress: logoResults[idx].styleProgress,
    offsetX: chanOffX[idx],
    offsetY: chanOffY[idx],
    frameDimensions: {
      width: Math.round(channels[idx].width * res.frameProgress),
      height: Math.round(channels[idx].height * res.frameProgress),
    },
  })) as [
    ContactChannelBuildState,
    ContactChannelBuildState,
    ContactChannelBuildState,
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
    channels: channelStates,
    form: {
      frameProgress: formFrameProgress,
      showFrame: showFormFrame,
      surfaceOpacity: formSurfaceOpacity,
      nameEmailProgress,
      messageProgress,
      buttonProgress,
      refineProgress: formRefine,
      offsetX: formOffX,
      offsetY: formOffY,
      frameDimensions: {
        width: Math.round(form.width * formFrameProgress),
        height: Math.round(form.height * formFrameProgress),
      },
    },
    layoutGuides: {
      visible: showGuides,
      opacity: guideOpacity,
      label: guideLabel,
    },
    sectionRefineProgress,
    allDone: false,
  };
}

export function useContactBuilder(
  anchorsRef: React.RefObject<ContactAnchors>
): {
  state: ContactBuilderState;
  triggerBuild: () => void;
} {
  const [state, setState] = useState<ContactBuilderState>(() =>
    createIdleState()
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const layoutRef = useRef<MeasuredContact | null>(null);

  const triggerBuild = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const updateMeasurement = () => {
      if (anchorsRef.current) {
        layoutRef.current = measureContact(anchorsRef.current);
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
        layoutRef.current = measureContact(anchorsRef.current);
      }

      if (layoutRef.current) {
        const next = evaluateContactTimeline(elapsed, layoutRef.current);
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
        layoutRef.current = measureContact(anchorsRef.current);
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
