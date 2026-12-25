import { DEFAULT_CERTS, SHEET_WEB_APP_URL } from '../data/curriculum';
import type {
  AuthUser,
  CertRecord,
  SheetSyncPayload,
  StoredAccount,
  StudyState,
  ToolCategory,
} from '../types/study';
import { getUserStateKey } from './studyLogic';

const CERT_REGISTRY_KEY = 'ai2k27_cert_registry_v1';
const AUTH_USER_KEY = 'ai2k27_email_user_v1';
const ACCOUNTS_KEY = 'ai2k27_email_accounts_v1';

const VALID_TOOL_CATS: ToolCategory[] = [
  'all',
  'writing',
  'image',
  'coding',
  'productivity',
  'study',
];

export const DEFAULT_STUDY_STATE: StudyState = {
  activeView: 'courses',
  completedLessons: [],
  lessonTimers: {},
  quizAnswered: {},
  quizAttempts: 0,
  bestExamScore: 0,
  examAttempts: 0,
  certificateClaimed: false,
  claimedCertId: 'AI2K27-TMP-1001',
  promptsBuilt: 0,
  xp: 0,
  expandedLessonId: 'l1',
  toolCat: 'all',
};

export function loadAuthUser(): AuthUser | null {
  try {
    const raw = JSON.parse(localStorage.getItem(AUTH_USER_KEY) || 'null');
    if (raw && typeof raw === 'object' && typeof raw.name === 'string' && raw.name) {
      return raw as AuthUser;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function saveAuthUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function loadAccounts(): Record<string, StoredAccount> {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
    if (raw && typeof raw === 'object') {
      return raw as Record<string, StoredAccount>;
    }
  } catch {
    // Ignore storage read errors
  }
  return {};
}

export function saveAccount(email: string, account: StoredAccount): void {
  try {
    const accounts = loadAccounts();
    accounts[email.toLowerCase()] = account;
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage write errors
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salted = `ai2k27_v1:${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(salted);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall through to deterministic fallback hash
  }
  let h = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv1a_${(h >>> 0).toString(16)}`;
}

export function loadStudyState(user: AuthUser | null): StudyState {
  try {
    const raw = JSON.parse(localStorage.getItem(getUserStateKey(user)) || 'null');
    if (raw && typeof raw === 'object') {
      const legacyView = raw.viewMode === 'store' ? 'overview' : raw.activeTab;
      const safeToolCat: ToolCategory = VALID_TOOL_CATS.includes(raw.toolCat)
        ? raw.toolCat
        : 'all';
      return {
        ...DEFAULT_STUDY_STATE,
        ...raw,
        activeView: raw.activeView || legacyView || 'courses',
        completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons : [],
        lessonTimers:
          raw.lessonTimers && typeof raw.lessonTimers === 'object' ? raw.lessonTimers : {},
        quizAnswered:
          raw.quizAnswered && typeof raw.quizAnswered === 'object' ? raw.quizAnswered : {},
        bestExamScore: typeof raw.bestExamScore === 'number' ? raw.bestExamScore : 0,
        examAttempts: typeof raw.examAttempts === 'number' ? raw.examAttempts : 0,
        certificateClaimed: Boolean(raw.certificateClaimed),
        claimedCertId:
          typeof raw.claimedCertId === 'string' && raw.claimedCertId
            ? raw.claimedCertId
            : 'AI2K27-TMP-1001',
        toolCat: safeToolCat,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_STUDY_STATE };
}

export function saveStudyState(user: AuthUser | null, state: StudyState): void {
  try {
    localStorage.setItem(getUserStateKey(user), JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
}

export function getCertRegistry(): Record<string, CertRecord> {
  try {
    const saved = JSON.parse(localStorage.getItem(CERT_REGISTRY_KEY) || '{}');
    if (saved && typeof saved === 'object') {
      return { ...DEFAULT_CERTS, ...(saved as Record<string, CertRecord>) };
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_CERTS };
}

export function saveCertToRegistry(certId: string, record: CertRecord): void {
  try {
    const current = JSON.parse(localStorage.getItem(CERT_REGISTRY_KEY) || '{}');
    const next = current && typeof current === 'object' ? current : {};
    next[certId.toUpperCase()] = record;
    localStorage.setItem(CERT_REGISTRY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors
  }
}

export function syncToGoogleSheet(payload: SheetSyncPayload): void {
  if (!SHEET_WEB_APP_URL) return;
  try {
    fetch(SHEET_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Non-blocking telemetry sync
    });
  } catch {
    // Ignore network errors
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
