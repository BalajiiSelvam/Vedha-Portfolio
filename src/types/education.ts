export interface EducationRecord {
  id: 'sslc' | 'hsc' | 'btech';
  indexLabel: string;
  qualification: string;
  institutionLabel: 'School' | 'College';
  institutionName: string;
  specialization?: string;
  yearOfCompletion: string;
  percentage: string;
  accentColor: string;
}

export const EDUCATION_RECORDS: EducationRecord[] = [
  {
    id: 'sslc',
    indexLabel: '01',
    qualification: 'SSLC',
    institutionLabel: 'School',
    institutionName: 'Municipal Girls Higher Secondary School',
    yearOfCompletion: '2024',
    percentage: '96.6%',
    accentColor: '#7BD88F',
  },
  {
    id: 'hsc',
    indexLabel: '02',
    qualification: 'HSC',
    institutionLabel: 'School',
    institutionName: 'Municipal Girls Higher Secondary School',
    yearOfCompletion: '2026',
    percentage: '92.5%',
    accentColor: '#F4A261',
  },
  {
    id: 'btech',
    indexLabel: '03',
    qualification: 'B.E',
    institutionLabel: 'College',
    institutionName: 'Sri Eshwar College Of Engineering',
    specialization: 'Computer Science and Engineering',
    yearOfCompletion: '2030',
    percentage: 'XX.X%',
    accentColor: '#7AA2F7',
  },
];

export type EducationCursorId =
  | 'eduHeading'
  | 'sslcCard'
  | 'sslcInfo'
  | 'hscCard'
  | 'hscInfo'
  | 'btechCard'
  | 'btechInfo'
  | 'eduLayout'
  | 'eduTypography'
  | 'eduRefine';

export interface EducationCursorState {
  id: EducationCursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface EducationCardBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  infoProgress: number; // 0..1 progressive typing across card fields
  typingActive: boolean;
  typographyProgress: number;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface EducationBuilderState {
  status: 'idle' | 'building' | 'done';
  cursors: EducationCursorState[];
  heading: {
    dividerProgress: number;
    boxProgress: number;
    showBox: boolean;
    typedChars: number;
    typingActive: boolean;
    typographyProgress: number;
    showTypeGuide: boolean;
  };
  cards: [
    EducationCardBuildState,
    EducationCardBuildState,
    EducationCardBuildState,
  ];
  layoutGuides: {
    visible: boolean;
    opacity: number;
    label: string | null;
  };
  sectionRefineProgress: number;
  allDone: boolean;
}

export interface EducationAnchors {
  section: HTMLElement | null;
  divider: HTMLDivElement | null;
  heading: HTMLDivElement | null;
  cards: [HTMLDivElement | null, HTMLDivElement | null, HTMLDivElement | null];
}
