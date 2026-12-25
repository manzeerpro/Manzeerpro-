export type ViewMode = 'overview' | 'courses' | 'playground' | 'quiz' | 'certificate';

export type ToolCategory =
  | 'all'
  | 'writing'
  | 'image'
  | 'coding'
  | 'productivity'
  | 'study';

export interface Lesson {
  id: string;
  title: string;
  def: string;
  detail: string;
  prompt: string;
}

export interface ModuleItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  badge: string;
  lessons: Lesson[];
}

export interface AiTool {
  name: string;
  cat: Exclude<ToolCategory, 'all'>;
  desc: string;
  url: string;
}

export interface QuizQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface PromptParts {
  role: string;
  task: string;
  context: string;
  format: string;
}

export interface CertRecord {
  studentName: string;
  date: string;
  issuer: string;
  founder: string;
}

export interface AuthUser {
  name: string;
  email: string;
  isGuest: boolean;
  loggedInAt: string;
}

export interface StoredAccount {
  name: string;
  email: string;
  passwordHash: string;
}

export interface StudyState {
  activeView: ViewMode;
  completedLessons: string[];
  lessonTimers: Record<string, number>;
  quizAnswered: Record<string, number>;
  quizAttempts: number;
  bestExamScore: number;
  examAttempts: number;
  certificateClaimed: boolean;
  claimedCertId: string;
  promptsBuilt: number;
  xp: number;
  expandedLessonId: string | null;
  toolCat: ToolCategory;
}

export type SheetSyncPayload =
  | {
      type: 'signin';
      email: string;
      name: string;
      xp: number;
      progress: string;
    }
  | {
      type: 'course';
      email: string;
      name: string;
      module: string;
      lessonsCompleted: number;
      timerStatus: string;
    }
  | {
      type: 'playground';
      email: string;
      name: string;
      toolUsed: string;
      promptsBuilt: number;
      promptScore: number;
    }
  | {
      type: 'quiz';
      email: string;
      name: string;
      quickQuizScore: number;
      finalExamScore: number;
      attempts: number;
    }
  | {
      type: 'certificate';
      email: string;
      name: string;
      certId: string;
    };
