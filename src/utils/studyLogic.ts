import type {
  AiTool,
  AuthUser,
  PromptParts,
  QuizQuestion,
  ToolCategory,
} from '../types/study';

export const STATE_KEY_BASE = 'ai2k27_study_state_v3';

export function calculateProgress(completedCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(completedCount, totalCount));
  return Math.round((clamped / totalCount) * 100);
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function isCertificateEligible(
  completedCount: number,
  totalLessons: number,
  bestExamScore: number,
  passScore: number,
): boolean {
  return totalLessons > 0 && completedCount >= totalLessons && bestExamScore >= passScore;
}

export function shuffleQuestionOptions(
  question: QuizQuestion,
  randomFn: () => number = Math.random,
): QuizQuestion {
  const entries = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.answer,
  }));
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  const newAnswer = entries.findIndex((e) => e.isCorrect);
  return {
    ...question,
    options: entries.map((e) => e.text),
    answer: newAnswer >= 0 ? newAnswer : 0,
  };
}

export function buildPromptOutput(parts: PromptParts): {
  text: string;
  score: number;
  statusLabel: string;
} {
  const role = parts.role.trim();
  const task = parts.task.trim();
  const context = parts.context.trim();
  const format = parts.format.trim();

  const lines: string[] = [];
  let score = 0;

  if (role) {
    lines.push(`Role: Act as a ${role}.`);
    score += 25;
  }
  if (task) {
    lines.push(`Task: ${task}.`);
    score += 25;
  }
  if (context) {
    lines.push(`Context: ${context}.`);
    score += 25;
  }
  if (format) {
    lines.push(`Format: ${format}.`);
    score += 25;
  }

  let statusLabel = 'Empty';
  if (score === 100) statusLabel = 'Complete';
  else if (score >= 50) statusLabel = 'Developing';
  else if (score > 0) statusLabel = 'Draft';

  return {
    text: lines.join('\n'),
    score,
    statusLabel,
  };
}

export function filterTools(tools: AiTool[], category: ToolCategory): AiTool[] {
  if (category === 'all') return tools;
  return tools.filter((t) => t.cat === category);
}

export function evaluateQuiz(
  questions: QuizQuestion[],
  answered: Record<string, number>,
): { answeredCount: number; correctCount: number; scorePct: number; totalCount: number } {
  const totalCount = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const pick = answered[q.id];
    if (pick !== undefined) {
      answeredCount += 1;
      if (pick === q.answer) {
        correctCount += 1;
      }
    }
  }

  const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  return { answeredCount, correctCount, scorePct, totalCount };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getInitials(name: string): string {
  const cleaned = (name || 'G').trim();
  if (!cleaned) return 'G';
  const parts = cleaned.split(/\s+/);
  const first = parts[0]?.[0] || 'G';
  const second = parts[1]?.[0] || '';
  return (first + second).toUpperCase();
}

export function getUserStateKey(user: AuthUser | null): string {
  if (user && !user.isGuest && user.email) {
    return `${STATE_KEY_BASE}_${user.email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  }
  return STATE_KEY_BASE;
}

export function formatCertDate(dateStr: string): string {
  if (!dateStr) return 'December 25, 2026';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return 'December 25, 2026';
  }
  const [y, m, d] = parts;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function generateCertificateId(randomFn: () => number = Math.random): string {
  const code = Math.floor(1000 + randomFn() * 9000);
  return `AI2K27-TMP-${code}`;
}

export function generateOtpCode(randomFn: () => number = Math.random): string {
  return String(Math.floor(100000 + randomFn() * 900000));
}

export function getTodayIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sanitizeFilename(name: string): string {
  const cleaned = (name || 'Student').trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
  return cleaned || 'Student';
}
