export type NavItemId =
  | 'Home'
  | 'Education'
  | 'Projects'
  | 'Skills'
  | 'Coding Profiles'
  | 'Contact';

export const NAV_ITEMS: NavItemId[] = [
  'Home',
  'Education',
  'Projects',
  'Skills',
  'Coding Profiles',
  'Contact',
];

export const PORTFOLIO_CONTENT = {
  firstName: 'VedhaShree',
  lastName: 'Selvam',
  fullName: 'VedhaShree Selvam',
  aboutHeading: 'About Me',
  aboutDescription:
    'An enthusiastic and driven engineering graduate with a strong passion for continuous learning, analytical thinking, and problem-solving. A proactive team player who values collaboration, embraces challenges, and is eager to contribute to innovative projects while continuously expanding technical expertise',
  portraitUrl: '/src/assets/images/profile_portrait_1795916791916.jpeg',
  portraitAlt: 'Studio portrait of VedhaShree Selvam',
} as const;

export type CursorId =
  | 'nav'
  | 'name'
  | 'aboutHeading'
  | 'aboutDesc'
  | 'image'
  | 'background'
  | 'navStyle'
  | 'typography'
  | 'layout'
  | 'finalStyle';

export interface CursorVisualState {
  id: CursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface NavBuildState {
  barLineProgress: number;
  visibleCount: number;
  activeItemTyping: { index: number; progress: number } | null;
  highlightIndex: number | null;
  // Cursor 7 — Navigation Styling
  stylingProgress: number;
  styledUpTo: number;
  activeUnderlineProgress: number;
  showNavGuides: boolean;
  done: boolean;
}

export interface NameBuildState {
  boxProgress: number;
  showBox: boolean;
  typedChars: number;
  typingActive: boolean;
  // Cursor 8 — Typography
  typographyProgress: number;
  showTypeOverlay: boolean;
  done: boolean;
}

export interface AboutHeadingBuildState {
  dividerProgress: number;
  boxProgress: number;
  showBox: boolean;
  typedChars: number;
  typingActive: boolean;
  // Cursor 8 — Typography
  typographyProgress: number;
  done: boolean;
}

export interface AboutDescBuildState {
  boxProgress: number;
  showBox: boolean;
  typedChars: number;
  typingActive: boolean;
  // Cursor 8 — Typography
  typographyProgress: number;
  done: boolean;
}

export interface ImageBuildState {
  frameProgress: number;
  showFrame: boolean;
  revealProgress: number;
  revealing: boolean;
  imageScale: number;
  frameDimensions: { width: number; height: number };
  done: boolean;
}

export interface BackgroundBuildState {
  gridProgress: number;
  particleProgress: number;
  ambientGlowProgress: number;
  emitterPos: { x: number; y: number; active: boolean };
  done: boolean;
}

export interface LayoutBuildState {
  // Cursor 9 — Layout spacing, positioning & alignment
  leftShiftX: number;
  leftShiftY: number;
  aboutGapOffset: number;
  rightShiftX: number;
  rightShiftY: number;
  showGridGuides: boolean;
  guideOpacity: number;
  activeSpacingLabel: string | null;
  done: boolean;
}

export interface FinalStyleBuildState {
  // Cursor 10 — Final visual styling & polish
  polishProgress: number;
  portraitGlowProgress: number;
  accentHighlightProgress: number;
  cornerAccentsProgress: number;
  sweepingEdge: boolean;
  done: boolean;
}

export interface BuilderState {
  cursors: CursorVisualState[];
  nav: NavBuildState;
  name: NameBuildState;
  aboutHeading: AboutHeadingBuildState;
  aboutDesc: AboutDescBuildState;
  image: ImageBuildState;
  background: BackgroundBuildState;
  layout: LayoutBuildState;
  finalStyle: FinalStyleBuildState;
  allDone: boolean;
}

export interface LayoutAnchors {
  header: HTMLDivElement | null;
  navItems: Array<HTMLAnchorElement | null>;
  name: HTMLDivElement | null;
  aboutDivider: HTMLDivElement | null;
  aboutHeading: HTMLDivElement | null;
  aboutDesc: HTMLDivElement | null;
  image: HTMLDivElement | null;
}
