import problemSolvingImg from '../assets/images/strength_problem_solving_1795924361466.jpg';
import designThinkingImg from '../assets/images/strength_design_thinking_1795924361270.jpg';
import criticalThinkingImg from '../assets/images/strength_critical_thinking_1795924361990.jpg';

export type PlatformId = 'leetcode' | 'codeforces' | 'codechef';

export interface CodingProfileRecord {
  id: PlatformId;
  indexLabel: string;
  name: string;
  url: string;
  displayUrl: string;
  accentHex: string;
  borderActive: string;
  borderHover: string;
  glowHover: string;
  tintBg: string;
}

export const CODING_PROFILES: CodingProfileRecord[] = [
  {
    id: 'leetcode',
    indexLabel: '01',
    name: 'LeetCode',
    url: 'https://leetcode.com/your-username/',
    displayUrl: 'leetcode.com/your-username',
    accentHex: '#FFA116',
    borderActive: 'rgba(255, 161, 22, 0.34)',
    borderHover: 'rgba(255, 161, 22, 0.72)',
    glowHover:
      '0 0 28px -6px rgba(255, 161, 22, 0.30), 0 20px 42px -24px rgba(0, 0, 0, 0.88)',
    tintBg: 'rgba(255, 161, 22, 0.06)',
  },
  {
    id: 'codeforces',
    indexLabel: '02',
    name: 'Codeforces',
    url: 'https://codeforces.com/profile/your-username',
    displayUrl: 'codeforces.com/profile/your-username',
    accentHex: '#1F8ACB',
    borderActive: 'rgba(31, 138, 203, 0.38)',
    borderHover: 'rgba(31, 138, 203, 0.76)',
    glowHover:
      '0 0 28px -6px rgba(31, 138, 203, 0.32), 0 20px 42px -24px rgba(0, 0, 0, 0.88)',
    tintBg: 'rgba(31, 138, 203, 0.065)',
  },
  {
    id: 'codechef',
    indexLabel: '03',
    name: 'CodeChef',
    url: 'https://www.codechef.com/users/your-username',
    displayUrl: 'codechef.com/users/your-username',
    accentHex: '#C58B59',
    borderActive: 'rgba(197, 139, 89, 0.36)',
    borderHover: 'rgba(197, 139, 89, 0.74)',
    glowHover:
      '0 0 28px -6px rgba(197, 139, 89, 0.30), 0 20px 42px -24px rgba(0, 0, 0, 0.88)',
    tintBg: 'rgba(197, 139, 89, 0.06)',
  },
];

export type StrengthId = 'problem-solving' | 'design-thinking' | 'critical-thinking';

export interface PersonalStrengthRecord {
  id: StrengthId;
  title: string;
  imageUrl: string;
  imageAlt: string;
  accentHex: string;
  borderActive: string;
  borderHover: string;
  glowHover: string;
}

export const PERSONAL_STRENGTHS: PersonalStrengthRecord[] = [
  {
    id: 'problem-solving',
    title: 'Problem Solving',
    imageUrl: problemSolvingImg,
    imageAlt: 'Interlocking geometric puzzle cubes with glowing circuit pathways representing Problem Solving',
    accentHex: '#7BD88F',
    borderActive: 'rgba(123, 216, 143, 0.32)',
    borderHover: 'rgba(123, 216, 143, 0.68)',
    glowHover:
      '0 0 24px -6px rgba(123, 216, 143, 0.28), 0 18px 36px -22px rgba(0, 0, 0, 0.85)',
  },
  {
    id: 'design-thinking',
    title: 'Design Thinking',
    imageUrl: designThinkingImg,
    imageAlt: 'Illuminated glass lightbulb orbited by a drafting curve and stylus representing Design Thinking',
    accentHex: '#F4A261',
    borderActive: 'rgba(244, 162, 97, 0.34)',
    borderHover: 'rgba(244, 162, 97, 0.70)',
    glowHover:
      '0 0 24px -6px rgba(244, 162, 97, 0.30), 0 18px 36px -22px rgba(0, 0, 0, 0.85)',
  },
  {
    id: 'critical-thinking',
    title: 'Critical Thinking',
    imageUrl: criticalThinkingImg,
    imageAlt: 'Faceted analytical lens refracting glowing decision pathways representing Critical Thinking',
    accentHex: '#7AA2F7',
    borderActive: 'rgba(122, 162, 247, 0.34)',
    borderHover: 'rgba(122, 162, 247, 0.70)',
    glowHover:
      '0 0 24px -6px rgba(122, 162, 247, 0.30), 0 18px 36px -22px rgba(0, 0, 0, 0.85)',
  },
];

export type CodingProfilesCursorId =
  | 'cpHeading'
  | 'pLeetcode'
  | 'pCodeforces'
  | 'pCodechef'
  | 'cpLogos'
  | 'cpLinks'
  | 'sProblem'
  | 'sDesign'
  | 'sCritical'
  | 'cpFinal';

export interface CodingProfilesCursorState {
  id: CodingProfilesCursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface ProfileItemBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  titleProgress: number;
  titleTyping: boolean;
  logoProgress: number;
  linkProgress: number;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface StrengthItemBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  imageProgress: number;
  titleProgress: number;
  titleTyping: boolean;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface CodingProfilesBuilderState {
  status: 'idle' | 'building' | 'done';
  cursors: CodingProfilesCursorState[];
  heading: {
    boxProgress: number;
    showBox: boolean;
    typedChars: number;
    typingActive: boolean;
    styled: boolean;
  };
  profiles: [ProfileItemBuildState, ProfileItemBuildState, ProfileItemBuildState];
  strengths: [StrengthItemBuildState, StrengthItemBuildState, StrengthItemBuildState];
  layoutGuides: {
    visible: boolean;
    opacity: number;
    splitX: number;
    label: string | null;
  };
  sectionRefineProgress: number;
  allDone: boolean;
}

export interface CodingProfilesAnchors {
  section: HTMLElement | null;
  heading: HTMLDivElement | null;
  profiles: [HTMLDivElement | null, HTMLDivElement | null, HTMLDivElement | null];
  strengths: [HTMLDivElement | null, HTMLDivElement | null, HTMLDivElement | null];
}
