
export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  topic: string;
  summary: string; // The "notes" or "content"
  fileData?: string; // Base64 string of the uploaded file
  fileName?: string; // Name of the file
  dateLogged: string;
  confidenceLevel: 'low' | 'medium' | 'high';
}

export type EventType = 'exam' | 'assignment' | 'reminder';

export interface CalendarEvent {
  id: string;
  subjectId?: string;
  date: string;
  title: string; // Formerly 'name'
  type: EventType;
  description?: string;
}

export interface ScheduledTask {
  id: string;
  date: string;
  type: 'review' | 'new_content' | 'simulation';
  topic?: string;
  description: string;
  completed: boolean;
  studySessionId?: string; // If reviewing a specific past session
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

// --- NEW DRIVE TYPES ---

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null means root
  createdAt: string;
}

export interface StoredFile {
  id: string;
  folderId: string | null;
  name: string;
  data: string; // Base64
  size: number;
  dateStudied: string; // The date this slide was used
  linkedSessionId: string; // Link to the StudySession
}

export enum AppView {
  DASHBOARD = 'dashboard',
  LOGGER = 'logger',
  EXAMS = 'exams', 
  SIMULATOR = 'simulator',
  MATERIALS = 'materials' // New view
}
