export interface JobResult {
  title: string;
  company: string;
  location: string;
  matchReason: string;
  matchScore: number;
  url?: string;
}

export interface CareerAnalysisResponse {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  resumeImprovements: string[];
  improvedResumeText: string;
  jobSuggestions: string[];
  roleFitScore: number;
  jobResults: JobResult[];
  hasMoreJobs: boolean;
}

export interface UserInput {
  resumeText: string;
  targetRole: string;
  jobsRequested: number;
}

export enum AppState {
  INPUT,
  ANALYZING,
  RESULTS,
  ERROR
}

export enum AppStatus {
  IDLE = 'idle',
  ANALYZING = 'analyzing',
  SUCCESS = 'success',
  ERROR = 'error',
}