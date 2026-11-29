export type ContactChannelId = 'gmail' | 'linkedin' | 'github';

export interface ContactChannelRecord {
  id: ContactChannelId;
  label: string;
  value: string;
  href: string;
  external: boolean;
  accentHex: string;
  borderActive: string;
  borderHover: string;
  glowHover: string;
  tintBg: string;
}

export const PLACEHOLDER_EMAIL = 'vedhashreeselvam15118@gmail.com';

export const CONTACT_CHANNELS: ContactChannelRecord[] = [
  {
    id: 'gmail',
    label: 'Gmail',
    value: PLACEHOLDER_EMAIL,
    href: `mailto:${PLACEHOLDER_EMAIL}`,
    external: false,
    accentHex: '#EA4335',
    borderActive: 'rgba(234, 67, 53, 0.34)',
    borderHover: 'rgba(234, 67, 53, 0.72)',
    glowHover:
      '0 0 26px -6px rgba(234, 67, 53, 0.30), 0 18px 38px -22px rgba(0, 0, 0, 0.86)',
    tintBg: 'rgba(234, 67, 53, 0.06)',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'linkedin.com/in/vedhashree-selvam-1b0847427/',
    href: 'https://www.linkedin.com/in/vedhashree-selvam-1b0847427/',
    external: true,
    accentHex: '#0A66C2',
    borderActive: 'rgba(10, 102, 194, 0.42)',
    borderHover: 'rgba(56, 152, 236, 0.78)',
    glowHover:
      '0 0 26px -6px rgba(10, 102, 194, 0.36), 0 18px 38px -22px rgba(0, 0, 0, 0.86)',
    tintBg: 'rgba(10, 102, 194, 0.08)',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/vedhashreeselvam',
    href: 'https://github.com/vedhashreeselvam',
    external: true,
    accentHex: '#BB9AF7',
    borderActive: 'rgba(187, 154, 247, 0.34)',
    borderHover: 'rgba(187, 154, 247, 0.72)',
    glowHover:
      '0 0 26px -6px rgba(187, 154, 247, 0.28), 0 18px 38px -22px rgba(0, 0, 0, 0.86)',
    tintBg: 'rgba(187, 154, 247, 0.06)',
  },
];

export type ContactCursorId =
  | 'contactHeading'
  | 'gmailInfo'
  | 'gmailLogo'
  | 'linkedinInfo'
  | 'linkedinLogo'
  | 'githubInfo'
  | 'githubLogo'
  | 'formInputs'
  | 'formMessage'
  | 'formSubmit';

export interface ContactCursorState {
  id: ContactCursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface ContactChannelBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  infoProgress: number;
  infoTyping: boolean;
  logoProgress: number;
  styleProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface ContactFormBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  nameEmailProgress: number;
  messageProgress: number;
  buttonProgress: number;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface ContactBuilderState {
  status: 'idle' | 'building' | 'done';
  cursors: ContactCursorState[];
  heading: {
    boxProgress: number;
    showBox: boolean;
    typedChars: number;
    typingActive: boolean;
    styled: boolean;
  };
  channels: [
    ContactChannelBuildState,
    ContactChannelBuildState,
    ContactChannelBuildState,
  ];
  form: ContactFormBuildState;
  layoutGuides: {
    visible: boolean;
    opacity: number;
    label: string | null;
  };
  sectionRefineProgress: number;
  allDone: boolean;
}

export interface ContactAnchors {
  section: HTMLElement | null;
  heading: HTMLDivElement | null;
  channels: [HTMLDivElement | null, HTMLDivElement | null, HTMLDivElement | null];
  form: HTMLDivElement | null;
}
