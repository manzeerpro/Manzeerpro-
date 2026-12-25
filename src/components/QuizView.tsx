import { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Shuffle, XCircle } from 'lucide-react';
import { QUIZZES } from '../data/curriculum';
import type { QuizQuestion } from '../types/study';
import { evaluateQuiz, shuffleQuestionOptions } from '../utils/studyLogic';

interface QuizViewProps {
  quizAnswered: Record<string, number>;
  quizAttempts: number;
  onAnswer: (questionId: string, optionIndex: number, isCorrect: boolean, totalQuestions: number, nextQuestions: QuizQuestion[]) => void;
  onRetake: () => void;
  onGoToCertificate: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizView({
  quizAnswered,
  quizAttempts,
  onAnswer,
  onRetake,
  onGoToCertificate,
}: QuizViewProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => QUIZZES);

  const getCanonicalIndex = (questionId: string, optionText: string): number => {
    const base = QUIZZES.find((q) => q.id === questionId);
    return base ? base.options.indexOf(optionText) : -1;
  };

  const canonicalAnsweredForScore = questions.reduce<Record<string, number>>((acc, q) => {
    const val = quizAnswered[q.id];
    if (val !== undefined) acc[q.id] = val;
    return acc;
  }, {});

  const { answeredCount, correctCount, scorePct, totalCount } = evaluateQuiz(
    QUIZZES,
    canonicalAnsweredForScore,
  );
  const allAnswered = answeredCount === totalCount;

  const handleShuffleRetake = () => {
    setQuestions((prev) => prev.map((q) => shuffleQuestionOptions(q)));
    onRetake();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-brand-600">Self Assessment</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
            Quick Tamil Quiz
          </h1>
          <p className="text-sm font-tamil text-slate-600 mt-1">
            சரியான பதிலைத் தேர்ந்தெடுத்து ஒவ்வொரு கேள்விக்கும் +15 XP பெறுங்கள்.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-5 tabular-nums">
            <div>
              <div className="text-xs text-slate-500">Score</div>
              <div className="text-base font-extrabold text-slate-900" data-testid="quiz-score">
                {correctCount} / {totalCount} ({scorePct}%)
              </div>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <div className="text-xs text-slate-500">Answered</div>
              <div className="text-base font-extrabold text-brand-600">
                {answeredCount} / {totalCount}
              </div>
            </div>
            {quizAttempts > 0 && (
              <>
                <div className="h-7 w-px bg-slate-200" />
                <div>
                  <div className="text-xs text-slate-500">Attempts</div>
                  <div className="text-base font-extrabold text-slate-900">{quizAttempts}</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={handleShuffleRetake}
          className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Shuffle / Retake Quiz</span>
        </button>
      </div>

      <div className="space-y-4">
        {questions.map((item, idx) => {
          const baseItem = QUIZZES.find((q) => q.id === item.id) ?? item;
          const picked = quizAnswered[item.id];
          const answered = picked !== undefined;
          const isCorrect = picked === baseItem.answer;

          return (
            <section
              key={item.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-base font-bold font-tamil text-slate-900">
                {idx + 1}. {item.q}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.options.map((opt, oIdx) => {
                  const canonicalIdx = getCanonicalIndex(item.id, opt);
                  const isSelected = picked === canonicalIdx;
                  const isRightOption = oIdx === item.answer;

                  let style =
                    'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
                  if (answered) {
                    if (isRightOption) {
                      style = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                    } else if (isSelected) {
                      style = 'bg-rose-50 border-rose-400 text-rose-950';
                    } else {
                      style = 'bg-slate-50 border-slate-200 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={`${item.id}-${oIdx}`}
                      type="button"
                      onClick={() =>
                        onAnswer(item.id, canonicalIdx, isRightOption, questions.length, QUIZZES)
                      }
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold font-tamil flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${style}`}
                    >
                      <span>
                        <strong className="mr-2 font-mono">{OPTION_LETTERS[oIdx]}.</strong>
                        {opt}
                      </span>
                      {answered && isRightOption && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {answered && isSelected && !isRightOption && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div
                  className={`rounded-xl p-3.5 text-xs sm:text-sm font-tamil flex items-start gap-2.5 ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-950 border border-emerald-200'
                      : 'bg-amber-50 text-amber-950 border border-amber-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <p>
                    <strong>
                      {isCorrect ? 'சரியான பதில்! (+15 XP) — ' : 'விளக்கம்: '}
                    </strong>
                    {item.explain}
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            {allAnswered
              ? `Quiz completed — ${correctCount} of ${totalCount} correct (${scorePct}%)`
              : 'Finish all 4 questions, then try the 10-question Final Exam'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Shuffling randomizes answer order without subtracting earned XP.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToCertificate}
          className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Go to Final Exam &amp; Certificate</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
