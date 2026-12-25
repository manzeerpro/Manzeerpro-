import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Lock,
  Pause,
  Play,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import { LESSON_TIMER_SECONDS, MODULES, TOTAL_LESSONS } from '../data/curriculum';
import { calculateProgress, formatTimer } from '../utils/studyLogic';
import { copyToClipboard } from '../utils/storage';

interface CoursesViewProps {
  completedLessons: string[];
  lessonTimers: Record<string, number>;
  timerPaused: boolean;
  expandedLessonId: string | null;
  xp: number;
  onToggleLesson: (lessonId: string) => void;
  onTogglePause: () => void;
  onSkipTimer: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string, moduleTitle: string) => void;
  onNotify: (msg: string) => void;
}

export function CoursesView({
  completedLessons,
  lessonTimers,
  timerPaused,
  expandedLessonId,
  xp,
  onToggleLesson,
  onTogglePause,
  onSkipTimer,
  onCompleteLesson,
  onNotify,
}: CoursesViewProps) {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const completedCount = completedLessons.length;
  const pct = calculateProgress(completedCount, TOTAL_LESSONS);

  const visibleModules =
    selectedModuleId === 'all' ? MODULES : MODULES.filter((m) => m.id === selectedModuleId);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopyPrompt = async (lessonId: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(lessonId);
      onNotify('Prompt copied to clipboard');
      setTimeout(() => setCopiedId((prev) => (prev === lessonId ? null : prev)), 1800);
    } else {
      onNotify('Unable to copy prompt');
    }
  };

  const handleSpeak = (key: string, text: string, lang: 'ta-IN' | 'en-US') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('Voice guide is not supported in this browser');
      return;
    }
    if (speakingKey === key) {
      window.speechSynthesis.cancel();
      setSpeakingKey(null);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.96;
      utter.onend = () => setSpeakingKey((prev) => (prev === key ? null : prev));
      utter.onerror = () => setSpeakingKey((prev) => (prev === key ? null : prev));
      setSpeakingKey(key);
      window.speechSynthesis.speak(utter);
      onNotify(lang === 'ta-IN' ? 'Playing Tamil voice guide' : 'Playing English prompt');
    } catch {
      setSpeakingKey(null);
      onNotify('Unable to play audio');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-brand-600">tutor_manzeerpro Curriculum</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
            AI 2K27 Study Roadmap
          </h1>
          <p className="text-sm font-tamil text-slate-600 mt-1">
            4 Modules · {TOTAL_LESSONS} தமிழ் Lessons · ஒவ்வொரு பாடத்திற்கும் 5 நிமிடப் பயிற்சி (+10 XP)
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 sm:min-w-[320px]">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-6 text-xs font-semibold tabular-nums whitespace-nowrap">
              <span className="text-slate-700" data-testid="progress-summary">
                {completedCount} / {TOTAL_LESSONS} Lessons Completed ({pct}%)
              </span>
              <span
                className="text-brand-600 inline-flex items-center gap-1 font-bold"
                data-testid="xp-counter"
              >
                <Zap className="w-3.5 h-3.5" />
                {xp} XP
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-brand-600 rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto no-scrollbar w-fit max-w-full">
        <button
          type="button"
          onClick={() => setSelectedModuleId('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedModuleId === 'all'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Modules
        </button>
        {MODULES.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setSelectedModuleId(mod.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedModuleId === mod.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Module {mod.number}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {visibleModules.map((mod) => {
          const modDone = mod.lessons.filter((l) => completedLessons.includes(l.id)).length;
          return (
            <section
              key={mod.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">{mod.title}</h2>
                  <p className="text-xs sm:text-sm font-tamil text-slate-500 mt-0.5">
                    {mod.subtitle}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                  {modDone} / {mod.lessons.length} completed · {mod.badge}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {mod.lessons.map((lesson) => {
                  const isDone = completedLessons.includes(lesson.id);
                  const isOpen = expandedLessonId === lesson.id;
                  const remaining =
                    lessonTimers[lesson.id] !== undefined
                      ? lessonTimers[lesson.id]
                      : LESSON_TIMER_SECONDS;
                  const isUnlocked = isDone || remaining <= 0;
                  const timerPct = Math.min(
                    100,
                    Math.max(0, Math.round(((LESSON_TIMER_SECONDS - remaining) / LESSON_TIMER_SECONDS) * 100)),
                  );
                  const formattedTime = formatTimer(remaining);
                  const taKey = `${lesson.id}-ta`;
                  const enKey = `${lesson.id}-en`;

                  return (
                    <div key={lesson.id} className="py-1.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onToggleLesson(lesson.id)}
                        aria-expanded={isOpen}
                        className="w-full py-2.5 px-2 rounded-lg flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-brand-50 text-brand-600'
                            }`}
                          >
                            {isDone ? (
                              <Check className="w-4 h-4" strokeWidth={2.5} />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                            )}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 font-tamil truncate">
                            {lesson.title}
                          </span>
                        </span>
                        <span className="flex items-center gap-3 shrink-0 tabular-nums">
                          {!isOpen && (
                            <span
                              className={`text-xs font-mono font-semibold ${
                                isDone
                                  ? 'text-emerald-700'
                                  : isUnlocked
                                    ? 'text-brand-600'
                                    : 'text-amber-700'
                              }`}
                            >
                              {isDone ? 'Done' : isUnlocked ? 'Ready' : formattedTime}
                            </span>
                          )}
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="mt-1 mb-3 ml-2 sm:ml-10 mr-1 sm:mr-2 space-y-4 pt-2">
                          <div className="space-y-1 bg-brand-50/70 rounded-xl p-4">
                            <div className="text-xs font-semibold text-brand-700 font-tamil">
                              வரையறை / விளக்கம் (Definition)
                            </div>
                            <p className="text-sm font-tamil font-semibold text-slate-900 leading-relaxed">
                              {lesson.def}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-slate-500 font-tamil">
                              ஆழமான விளக்கம் (Deep Explanation)
                            </div>
                            <p className="text-sm font-tamil text-slate-700 leading-relaxed max-w-3xl">
                              {lesson.detail}
                            </p>
                          </div>

                          <div className="rounded-xl bg-navy-900 text-slate-100 p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-semibold text-sky-300">
                                Practical Prompt Example
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyPrompt(lesson.id, lesson.prompt)}
                                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                {copiedId === lesson.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed text-slate-200">
                              {lesson.prompt}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSpeak(taKey, `${lesson.def} ${lesson.detail}`, 'ta-IN')
                              }
                              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer font-tamil"
                            >
                              {speakingKey === taKey ? (
                                <Square className="w-3.5 h-3.5 fill-current text-brand-600" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" />
                              )}
                              <span>{speakingKey === taKey ? 'Stop Audio' : 'தமிழ் Voice'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleSpeak(enKey, `${lesson.title}. ${lesson.prompt}`, 'en-US')
                              }
                              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              {speakingKey === enKey ? (
                                <Square className="w-3.5 h-3.5 fill-current text-brand-600" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {speakingKey === enKey ? 'Stop Audio' : 'English Prompt'}
                              </span>
                            </button>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            {!isDone && !isUnlocked ? (
                              <div className="flex flex-wrap items-center gap-2.5">
                                <div
                                  className="inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 tabular-nums"
                                  title="5 நிமிடப் பயிற்சி முடிந்ததும் Mark Complete திறக்கும்"
                                  data-testid={`lesson-timer-${lesson.id}`}
                                >
                                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                                  <span className="text-xs font-mono font-bold text-amber-900">
                                    {formattedTime}
                                  </span>
                                  <span className="w-16 h-1.5 rounded-full bg-amber-200/80 overflow-hidden">
                                    <span
                                      className="block h-full bg-amber-600 rounded-full transition-all duration-300"
                                      style={{ width: `${timerPct}%` }}
                                    />
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={onTogglePause}
                                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  {timerPaused ? (
                                    <>
                                      <Play className="w-3 h-3 fill-current" />
                                      <span>Resume</span>
                                    </>
                                  ) : (
                                    <>
                                      <Pause className="w-3 h-3 fill-current" />
                                      <span>Pause</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onSkipTimer(lesson.id)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Skip Timer (Demo)
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs font-tamil text-slate-500">
                                {isDone
                                  ? 'இந்தப் பாடம் வெற்றிகரமாக முடிக்கப்பட்டது.'
                                  : '5 நிமிடப் பயிற்சி முடிந்தது — Mark Complete செய்யலாம்.'}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => onCompleteLesson(lesson.id, mod.title)}
                              disabled={isDone || !isUnlocked}
                              className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                                isDone
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                                  : isUnlocked
                                    ? 'bg-brand-600 hover:bg-brand-700 text-white cursor-pointer'
                                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                              ) : !isUnlocked ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : null}
                              <span>
                                {isDone
                                  ? 'Completed'
                                  : isUnlocked
                                    ? 'Mark Complete (+10 XP)'
                                    : `Mark Complete (${formattedTime})`}
                              </span>
                            </button>
                          </div>
                          {!isDone && !isUnlocked && (
                            <p className="text-[11px] font-tamil text-slate-500 -mt-2 sm:text-right">
                              5 நிமிடங்கள் படித்த பிறகு Mark Complete (+10 XP) திறக்கும்.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
