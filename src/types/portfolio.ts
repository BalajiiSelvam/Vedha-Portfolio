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
  firstName: 'Adrian',
  lastName: 'Vance',
  fullName: 'Adrian Vance',
  aboutHeading: 'About Me',
  aboutDescription:
    'I am a software engineer and interface architect crafting fast, resilient web applications. My work blends disciplined systems engineering with refined visual design to build expressive, enduring digital products.',
  portraitUrl: '/src/assets/images/profile_portrait_1795916791916.jpg',
  portraitAlt: 'Studio portrait of Adrian Vance',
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
