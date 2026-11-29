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
    institutionName: 'Your School Name',
    yearOfCompletion: '20XX',
    percentage: 'XX.X%',
    accentColor: '#7BD88F',
  },
  {
    id: 'hsc',
    indexLabel: '02',
    qualification: 'HSC',
    institutionLabel: 'School',
    institutionName: 'Your Higher Secondary School',
    yearOfCompletion: '20XX',
    percentage: 'XX.X%',
    accentColor: '#F4A261',
  },
  {
    id: 'btech',
    indexLabel: '03',
    qualification: 'B.Tech',
    institutionLabel: 'College',
    institutionName: 'Your College Name',
    specialization: 'Information Technology',
    yearOfCompletion: '20XX',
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
