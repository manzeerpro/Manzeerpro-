import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CertificateView } from './components/CertificateView';
import { CoursesView } from './components/CoursesView';
import { Header } from './components/Header';
import { PlaygroundView } from './components/PlaygroundView';
import { QuizView } from './components/QuizView';
import { StoreOverview } from './components/StoreOverview';
import { Toast } from './components/Toast';
import { AuthModal, ProfileModal } from './components/AuthModals';
import {
  EXAM_PASS_SCORE,
  LESSON_TIMER_SECONDS,
  QUIZZES,
  TOTAL_LESSONS,
} from './data/curriculum';
import type {
  AuthUser,
  QuizQuestion,
  StudyState,
  ToolCategory,
  ViewMode,
} from './types/study';
import {
  DEFAULT_STUDY_STATE,
  loadAuthUser,
  loadStudyState,
  saveAuthUser,
  saveStudyState,
  syncToGoogleSheet,
} from './utils/storage';
import { calculateProgress, evaluateQuiz, getTodayIsoDate } from './utils/studyLogic';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => loadAuthUser());
  const [state, setState] = useState<StudyState>(() => {
    const user = loadAuthUser();
    const loaded = loadStudyState(user);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return { ...loaded, activeView: 'courses' };
      }
    }
    return loaded;
  });

  const [timerPaused, setTimerPaused] = useState(false);

  const [studentName, setStudentName] = useState<string>(() => {
    const user = loadAuthUser();
    return user && !user.isGuest ? user.name : 'Student Name';
  });
  const [completionDate, setCompletionDate] = useState<string>(() => getTodayIsoDate());
  const [certificateId, setCertificateId] = useState<string>(() => {
    const user = loadAuthUser();
    const loaded = loadStudyState(user);
    return loaded.claimedCertId || 'AI2K27-TMP-1001';
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const updateState = useCallback(
    (updater: (prev: StudyState) => StudyState) => {
      setState((prev) => {
        const next = updater(prev);
        saveStudyState(currentUser, next);
        return next;
      });
    },
    [currentUser],
  );

  // Live 5-minute study countdown timer for the currently expanded lesson
  useEffect(() => {
    if (state.activeView !== 'courses') return;
    const lessonId = state.expandedLessonId;
    if (!lessonId || timerPaused) return;
    if (state.completedLessons.includes(lessonId)) return;

    const currentRemaining =
      state.lessonTimers[lessonId] !== undefined
        ? state.lessonTimers[lessonId]
        : LESSON_TIMER_SECONDS;
    if (currentRemaining <= 0) return;

    const intervalId = window.setInterval(() => {
      setState((prev) => {
        const activeId = prev.expandedLessonId;
        if (!activeId || prev.completedLessons.includes(activeId)) return prev;
        const rem =
          prev.lessonTimers[activeId] !== undefined
            ? prev.lessonTimers[activeId]
            : LESSON_TIMER_SECONDS;
        if (rem <= 0) return prev;
        const nextRem = Math.max(0, rem - 1);
        const next: StudyState = {
          ...prev,
          lessonTimers: {
            ...prev.lessonTimers,
            [activeId]: nextRem,
          },
        };
        saveStudyState(currentUser, next);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [
    state.activeView,
    state.expandedLessonId,
    state.completedLessons,
    state.lessonTimers,
    timerPaused,
    currentUser,
  ]);

  const handleSelectView = (view: ViewMode) => {
    updateState((prev) => ({ ...prev, activeView: view }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuthButton = () => {
    if (currentUser) {
      setProfileModalOpen(true);
    } else {
      setAuthModalOpen(true);
    }
  };

  const handleAuthenticated = (user: AuthUser) => {
    saveAuthUser(user);
    setCurrentUser(user);

    const loaded = loadStudyState(user);
    setState({ ...loaded, activeView: loaded.activeView || 'courses' });
    setCertificateId(loaded.claimedCertId || 'AI2K27-TMP-1001');

    if (!user.isGuest) {
      setStudentName(user.name);
      const pct = calculateProgress(loaded.completedLessons.length, TOTAL_LESSONS);
      syncToGoogleSheet({
        type: 'signin',
        email: user.email,
        name: user.name,
        xp: loaded.xp,
        progress: `${pct}%`,
      });
      notify(`Welcome, ${user.name}`);
    } else {
      notify('Continuing as Guest (Demo)');
    }
  };

  const handleSignOut = () => {
    setProfileModalOpen(false);
    saveAuthUser(null);
    setCurrentUser(null);
    setState({ ...DEFAULT_STUDY_STATE, activeView: 'overview' });
    setStudentName('Student Name');
    setCertificateId('AI2K27-TMP-1001');
    notify('Signed out');
  };

  const handleToggleLesson = (lessonId: string) => {
    setTimerPaused(false);
    updateState((prev) => ({
      ...prev,
      expandedLessonId: prev.expandedLessonId === lessonId ? null : lessonId,
    }));
  };

  const handleSkipTimer = (lessonId: string) => {
    updateState((prev) => ({
      ...prev,
      lessonTimers: {
        ...prev.lessonTimers,
        [lessonId]: 0,
      },
    }));
    notify('Timer skipped — Mark Complete unlocked');
  };

  const handleCompleteLesson = (lessonId: string, moduleTitle: string) => {
    if (state.completedLessons.includes(lessonId)) return;
    const rem =
      state.lessonTimers[lessonId] !== undefined
        ? state.lessonTimers[lessonId]
        : LESSON_TIMER_SECONDS;
    if (rem > 0) {
      notify('Finish the 5-minute study timer first');
      return;
    }

    const nextCount = state.completedLessons.length + 1;
    updateState((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        xp: prev.xp + 10,
      };
    });
    if (currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'course',
        email: currentUser.email,
        name: currentUser.name,
        module: moduleTitle,
        lessonsCompleted: nextCount,
        timerStatus: 'Completed',
      });
    }
    notify('Lesson completed (+10 XP)');
  };

  const handleChangeToolCat = (toolCat: ToolCategory) => {
    updateState((prev) => ({ ...prev, toolCat }));
  };

  const handleLogToolUse = (toolName: string, promptScore: number) => {
    if (currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'playground',
        email: currentUser.email,
        name: currentUser.name,
        toolUsed: toolName,
        promptsBuilt: state.promptsBuilt,
        promptScore,
      });
    }
  };

  const handlePromptCopied = (promptScore: number) => {
    const nextBuilt = state.promptsBuilt + 1;
    updateState((prev) => ({ ...prev, promptsBuilt: nextBuilt }));
    if (currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'playground',
        email: currentUser.email,
        name: currentUser.name,
        toolUsed: '4-Part Prompt Builder',
        promptsBuilt: nextBuilt,
        promptScore,
      });
    }
  };

  const handleQuizAnswer = (
    questionId: string,
    optionIndex: number,
    isCorrect: boolean,
    totalQuestions: number,
    questionsList: QuizQuestion[],
  ) => {
    const alreadyAnswered = state.quizAnswered[questionId] !== undefined;
    const nextAnswered = { ...state.quizAnswered, [questionId]: optionIndex };
    const { answeredCount, scorePct } = evaluateQuiz(questionsList, nextAnswered);
    const shouldIncrementAttempt = !alreadyAnswered && answeredCount === totalQuestions;
    const nextAttempts = shouldIncrementAttempt ? state.quizAttempts + 1 : state.quizAttempts;

    updateState((prev) => ({
      ...prev,
      quizAnswered: nextAnswered,
      quizAttempts: nextAttempts,
      xp: !alreadyAnswered && isCorrect ? prev.xp + 15 : prev.xp,
    }));

    if (!alreadyAnswered && isCorrect) {
      notify('Correct answer (+15 XP)');
    }

    if (shouldIncrementAttempt && currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'quiz',
        email: currentUser.email,
        name: currentUser.name,
        quickQuizScore: scorePct,
        finalExamScore: state.bestExamScore * 10,
        attempts: nextAttempts,
      });
    }
  };

  const handleRetakeQuiz = () => {
    updateState((prev) => ({
      ...prev,
      quizAnswered: {},
    }));
    notify('Quiz shuffled & reset');
  };

  const handleSubmitExam = (score: number, total: number) => {
    const wasPassed = state.bestExamScore >= EXAM_PASS_SCORE;
    const isNowPassed = score >= EXAM_PASS_SCORE;
    const nextBest = Math.max(state.bestExamScore, score);
    const nextAttempts = state.examAttempts + 1;
    const bonusXp = !wasPassed && isNowPassed ? 50 : 0;

    updateState((prev) => ({
      ...prev,
      bestExamScore: nextBest,
      examAttempts: nextAttempts,
      xp: prev.xp + bonusXp,
    }));

    if (currentUser && !currentUser.isGuest) {
      const quickPct = evaluateQuiz(QUIZZES, state.quizAnswered).scorePct;
      syncToGoogleSheet({
        type: 'quiz',
        email: currentUser.email,
        name: currentUser.name,
        quickQuizScore: quickPct,
        finalExamScore: Math.round((score / total) * 100),
        attempts: nextAttempts,
      });
    }

    notify(
      isNowPassed
        ? bonusXp > 0
          ? `Final Exam passed (${score}/${total})! +${bonusXp} XP`
          : `Final Exam passed (${score}/${total})`
        : `Exam score: ${score}/${total} (Need ${EXAM_PASS_SCORE}+ to pass)`,
    );
  };

  const handleClaimCertificate = (certId: string, name: string) => {
    updateState((prev) => ({
      ...prev,
      certificateClaimed: true,
      claimedCertId: certId,
    }));
    if (currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'certificate',
        email: currentUser.email,
        name,
        certId,
      });
    }
  };

  const handleRegisterCertificate = (certId: string, name: string) => {
    updateState((prev) => ({
      ...prev,
      claimedCertId: certId,
    }));
    if (currentUser && !currentUser.isGuest) {
      syncToGoogleSheet({
        type: 'certificate',
        email: currentUser.email,
        name,
        certId,
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-slate-900">
      <Toast message={toastMsg} />

      <Header
        activeView={state.activeView}
        onSelectView={handleSelectView}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuthButton}
      />

      <main className="flex-1 w-full pb-20 md:pb-12">
        {state.activeView === 'overview' ? (
          <StoreOverview
            onOpenCourses={() => handleSelectView('courses')}
            onOpenAuth={handleOpenAuthButton}
            completedCount={state.completedLessons.length}
            totalLessons={TOTAL_LESSONS}
            isSignedIn={Boolean(currentUser)}
          />
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {state.activeView === 'courses' && (
              <CoursesView
                completedLessons={state.completedLessons}
                lessonTimers={state.lessonTimers}
                timerPaused={timerPaused}
                expandedLessonId={state.expandedLessonId}
                xp={state.xp}
                onToggleLesson={handleToggleLesson}
                onTogglePause={() => setTimerPaused((p) => !p)}
                onSkipTimer={handleSkipTimer}
                onCompleteLesson={handleCompleteLesson}
                onNotify={notify}
              />
            )}

            {state.activeView === 'playground' && (
              <PlaygroundView
                toolCat={state.toolCat}
                onChangeToolCat={handleChangeToolCat}
                onLogToolUse={handleLogToolUse}
                onPromptCopied={handlePromptCopied}
                onNotify={notify}
              />
            )}

            {state.activeView === 'quiz' && (
              <QuizView
                quizAnswered={state.quizAnswered}
                quizAttempts={state.quizAttempts}
                onAnswer={handleQuizAnswer}
                onRetake={handleRetakeQuiz}
                onGoToCertificate={() => handleSelectView('certificate')}
              />
            )}

            {state.activeView === 'certificate' && (
              <CertificateView
                studentName={studentName}
                completionDate={completionDate}
                certificateId={certificateId}
                completedLessonsCount={state.completedLessons.length}
                bestExamScore={state.bestExamScore}
                examAttempts={state.examAttempts}
                certificateClaimed={state.certificateClaimed}
                onChangeName={setStudentName}
                onChangeDate={setCompletionDate}
                onChangeCertId={setCertificateId}
                onGoToCourses={() => handleSelectView('courses')}
                onSubmitExam={handleSubmitExam}
                onClaimCertificate={handleClaimCertificate}
                onRegisterCertificate={handleRegisterCertificate}
                onNotify={notify}
              />
            )}
          </div>
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>AI 2K27: Learn AI · tutor_manzeerpro (MHD_MANZEER)</span>
          <span>4 Modules · {TOTAL_LESSONS} தமிழ் Lessons · Verifiable Certificate</span>
        </div>
      </footer>

      <BottomNav activeView={state.activeView} onSelectView={handleSelectView} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onNotify={notify}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        user={currentUser}
        xp={state.xp}
        completedCount={state.completedLessons.length}
        onClose={() => setProfileModalOpen(false)}
        onSwitchAccount={() => {
          setProfileModalOpen(false);
          setAuthModalOpen(true);
        }}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
