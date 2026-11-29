export const PLACEHOLDER_GITHUB_URL =
  'https://github.com/your-username/your-repository';

export interface ProjectRecord {
  id: 'fake-job-detector' | 'myai' | 'drawz';
  indexLabel: string;
  name: string;
  date: string;
  githubUrl?: string;
  techStack?: string[];
  description: string;
}

export const PROJECT_RECORDS: ProjectRecord[] = [
  {
    id: 'fake-job-detector',
    indexLabel: '01',
    name: 'Fake Job and Internship Listing Detector',
    date: 'Ongoing',
    description:
      'Currently developing a web-based job and internship portal designed to identify and expose fraudulent job postings and internship opportunities. Implementing features to help users verify listings, recognize potential recruitment scams, and make informed career decisions. Aiming to create a safer and more reliable platform for job seekers through fraud detection and awareness.',
  },
  {
    id: 'myai',
    indexLabel: '02',
    name: 'MyAI – Web Application',
    date: 'November 2026',
    githubUrl: PLACEHOLDER_GITHUB_URL,
    techStack: ['HTML', 'CSS', 'JavaScript', 'NodeJS', 'Gemini API'],
    description:
      'Developed a beginner-friendly AI-powered chatbot featuring an intuitive frontend built with HTML, CSS, and JavaScript, supported by a Node.js backend. Integrated the Gemini AI API to process user queries through secure backend request forwarding and generate intelligent responses.',
  },
  {
    id: 'drawz',
    indexLabel: '03',
    name: 'DrawZ – Mobile Application',
    date: 'October 2026',
    githubUrl: PLACEHOLDER_GITHUB_URL,
    techStack: ['Kotlin', 'XML', 'Android SDK', 'Gradle'],
    description:
      'Developed a simple Android drawing application that enables users to create freehand drawings, draw geometric shapes, erase content, and select canvas sizes. Implemented recent drawings management and image export functionality, supporting PNG, JPG, and JPEG formats.',
  },
];

export type ProjectsCursorId =
  | 'projHeading'
  | 'p1Title'
  | 'p1Desc'
  | 'p2Title'
  | 'p2Stack'
  | 'p2Desc'
  | 'p3Title'
  | 'p3Stack'
  | 'p3Desc'
  | 'projFinal';

export interface ProjectsCursorState {
  id: ProjectsCursorId;
  label: string;
  color: string;
  x: number;
  y: number;
  opacity: number;
  clicking: boolean;
  clickSeq: number;
}

export interface ProjectRowBuildState {
  frameProgress: number;
  showFrame: boolean;
  surfaceOpacity: number;
  titleProgress: number;
  titleTyping: boolean;
  metaProgress: number; // status or date
  descProgress: number;
  descTyping: boolean;
  stackProgress: number;
  linkProgress: number;
  refineProgress: number;
  offsetX: number;
  offsetY: number;
  frameDimensions: { width: number; height: number };
}

export interface ProjectsBuilderState {
  status: 'idle' | 'building' | 'done';
  cursors: ProjectsCursorState[];
  heading: {
    boxProgress: number;
    showBox: boolean;
    typedChars: number;
    typingActive: boolean;
    styled: boolean;
  };
  rows: [ProjectRowBuildState, ProjectRowBuildState, ProjectRowBuildState];
  layoutGuides: {
    visible: boolean;
    opacity: number;
    label: string | null;
  };
  sectionRefineProgress: number;
  allDone: boolean;
}

export interface ProjectsAnchors {
  section: HTMLElement | null;
  heading: HTMLDivElement | null;
  rows: [HTMLDivElement | null, HTMLDivElement | null, HTMLDivElement | null];
}
