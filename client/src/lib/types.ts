/** Backend API response envelope (unchanged contract). */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthUser {
  id: number;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Job {
  id: number;
  user_id: number;
  title: string;
  company: string;
  description: string;
  created_at: string;
}

export interface UploadResumeResponse {
  resume_id: number;
  file_url: string;
  original_filename: string;
  parsed_text: string; // 300-char preview
}

export interface AnalysisResult {
  resume_id: number;
  job_id: number;
  match_score: number;
  missing_skills: string[];
  recommendations: string[];
}

/** Locally recorded resume upload (real API results; persisted client-side
 *  until the backend exposes GET /resumes). */
export interface ResumeRecord {
  id: number;
  original_filename: string;
  uploaded_at: string;
  parsed_preview: string;
}

/** Locally recorded analysis run (real API results; persisted client-side
 *  until the backend exposes a history endpoint). */
export interface HistoryEntry {
  id: string;
  job_id: number;
  job_title: string;
  company: string;
  resume_id: number;
  resume_name: string;
  match_score: number;
  missing_skills: string[];
  recommendations: string[];
  analyzed_at: string;
}
