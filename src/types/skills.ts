export type TechIconId =
  | 'c'
  | 'cpp'
  | 'python'
  | 'html5'
  | 'css'
  | 'javascript'
  | 'nodejs'
  | 'mysql'
  | 'git'
  | 'github'
  | 'figma'
  | 'canva'
  | 'notion'
  | 'vscode'
  | 'windows'
  | 'ubuntu';

export interface SkillTechnology {
  id: TechIconId;
  name: string;
  brandHex: string;
}

export type SkillCategoryId =
  | 'languages'
  | 'web'
  | 'database'
  | 'vcs'
  | 'tools'
  | 'os';

export interface SkillCategory {
  id: SkillCategoryId;
  indexLabel: string;
  title: string;
  accentHex: string;
  borderActive: string;
  borderHover: string;
  glowHover: string;
  tintBg: string;
  dividerColor: string;
  colSpanClass: string;
  gridColsClass: string;
  technologies: SkillTechnology[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    indexLabel: '01',
    title: 'Programming Languages',
    accentHex: '#7BD88F',
    borderActive: 'rgba(123, 216, 143, 0.34)',
    borderHover: 'rgba(123, 216, 143, 0.68)',
    glowHover:
      '0 0 28px -6px rgba(123, 216, 143, 0.28), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(123, 216, 143, 0.055)',
    dividerColor: 'rgba(123, 216, 143, 0.24)',
    colSpanClass: 'lg:col-span-5',
    gridColsClass: 'grid-cols-3',
    technologies: [
      { id: 'c', name: 'C', brandHex: '#659AD2' },
      { id: 'cpp', name: 'C++', brandHex: '#00599C' },
      { id: 'python', name: 'Python', brandHex: '#FFD43B' },
    ],
  },
  {
    id: 'web',
    indexLabel: '02',
    title: 'Web Development',
    accentHex: '#F4A261',
    borderActive: 'rgba(244, 162, 97, 0.36)',
    borderHover: 'rgba(244, 162, 97, 0.70)',
    glowHover:
      '0 0 28px -6px rgba(244, 162, 97, 0.30), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(244, 162, 97, 0.055)',
    dividerColor: 'rgba(244, 162, 97, 0.24)',
    colSpanClass: 'lg:col-span-7',
    gridColsClass: 'grid-cols-2 sm:grid-cols-4',
    technologies: [
      { id: 'html5', name: 'HTML5', brandHex: '#E34F26' },
      { id: 'css', name: 'CSS', brandHex: '#33A9DC' },
      { id: 'javascript', name: 'JavaScript', brandHex: '#F7DF1E' },
      { id: 'nodejs', name: 'NodeJS', brandHex: '#68A063' },
    ],
  },
  {
    id: 'database',
    indexLabel: '03',
    title: 'Database',
    accentHex: '#56D3C4',
    borderActive: 'rgba(86, 211, 196, 0.36)',
    borderHover: 'rgba(86, 211, 196, 0.70)',
    glowHover:
      '0 0 28px -6px rgba(86, 211, 196, 0.28), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(86, 211, 196, 0.055)',
    dividerColor: 'rgba(86, 211, 196, 0.24)',
    colSpanClass: 'lg:col-span-4',
    gridColsClass: 'grid-cols-1',
    technologies: [{ id: 'mysql', name: 'MySQL', brandHex: '#00758F' }],
  },
  {
    id: 'os',
    indexLabel: '04',
    title: 'Familiar Operating Systems',
    accentHex: '#F28482',
    borderActive: 'rgba(242, 132, 130, 0.36)',
    borderHover: 'rgba(242, 132, 130, 0.70)',
    glowHover:
      '0 0 28px -6px rgba(242, 132, 130, 0.28), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(242, 132, 130, 0.055)',
    dividerColor: 'rgba(242, 132, 130, 0.24)',
    colSpanClass: 'lg:col-span-8',
    gridColsClass: 'grid-cols-2',
    technologies: [
      { id: 'windows', name: 'Windows', brandHex: '#00A4EF' },
      { id: 'ubuntu', name: 'Ubuntu (Linux)', brandHex: '#E95420' },
    ],
  },
  {
    id: 'tools',
    indexLabel: '05',
    title: 'Tools and IDEs',
    accentHex: '#7AA2F7',
    borderActive: 'rgba(122, 162, 247, 0.38)',
    borderHover: 'rgba(122, 162, 247, 0.72)',
    glowHover:
      '0 0 28px -6px rgba(122, 162, 247, 0.30), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(122, 162, 247, 0.055)',
    dividerColor: 'rgba(122, 162, 247, 0.24)',
    colSpanClass: 'lg:col-span-8',
    gridColsClass: 'grid-cols-2 sm:grid-cols-4',
    technologies: [
      { id: 'figma', name: 'Figma', brandHex: '#A259FF' },
      { id: 'canva', name: 'Canva', brandHex: '#00C4CC' },
      { id: 'notion', name: 'Notion', brandHex: '#F5F0E6' },
      { id: 'vscode', name: 'VS Code', brandHex: '#1F9CF0' },
    ],
  },
  {
    id: 'vcs',
    indexLabel: '06',
    title: 'Version Control',
    accentHex: '#BB9AF7',
    borderActive: 'rgba(187, 154, 247, 0.36)',
    borderHover: 'rgba(187, 154, 247, 0.70)',
    glowHover:
      '0 0 28px -6px rgba(187, 154, 247, 0.28), 0 20px 42px -24px rgba(0, 0, 0, 0.85)',
    tintBg: 'rgba(187, 154, 247, 0.055)',
    dividerColor: 'rgba(187, 154, 247, 0.24)',
    colSpanClass: 'lg:col-span-4',
    gridColsClass: 'grid-cols-2',
    technologies: [
      { id: 'git', name: 'Git', brandHex: '#F05032' },
      { id: 'github', name: 'GitHub', brandHex: '#F5F0E6' },
    ],
  },
];

export type SkillsCursorId =
  | 'skillsHeading'
  | 'catLang'
  | 'catWeb'
  | 'catDb'
  | 'catVcs'
  | 'catTools'
  | 'catOs'
  | 'techLogos'
  | 'techNames'
  | 'skillsFinal';

export interface SkillsCursorState {
  id: SkillsCursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface SkillCategoryBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  titleProgress: number;
  titleTyping: boolean;
  logoProgress: number;
  labelProgress: number;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface SkillsBuilderState {
  status: 'idle' | 'building' | 'done';
  cursors: SkillsCursorState[];
  heading: {
    boxProgress: number;
    showBox: boolean;
    typedChars: number;
    typingActive: boolean;
    styled: boolean;
  };
  categories: [
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
    SkillCategoryBuildState,
  ];
  layoutGuides: {
    visible: boolean;
    opacity: number;
    label: string | null;
  };
  sectionRefineProgress: number;
  allDone: boolean;
}

export interface SkillsAnchors {
  section: HTMLElement | null;
  heading: HTMLDivElement | null;
  categories: [
    HTMLDivElement | null,
    HTMLDivElement | null,
    HTMLDivElement | null,
    HTMLDivElement | null,
    HTMLDivElement | null,
    HTMLDivElement | null,
  ];
}
