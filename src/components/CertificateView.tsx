import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Dices,
  Download,
  Loader2,
  Lock,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  EXAM_PASS_SCORE,
  FINAL_EXAM_QUESTIONS,
  TOTAL_LESSONS,
} from '../data/curriculum';
import type { CertRecord, QuizQuestion } from '../types/study';
import {
  formatCertDate,
  generateCertificateId,
  isCertificateEligible,
  sanitizeFilename,
  shuffleQuestionOptions,
} from '../utils/studyLogic';
import { getCertRegistry, saveCertToRegistry } from '../utils/storage';

interface CertificateViewProps {
  studentName: string;
  completionDate: string;
  certificateId: string;
  completedLessonsCount: number;
  bestExamScore: number;
  examAttempts: number;
  certificateClaimed: boolean;
  onChangeName: (name: string) => void;
  onChangeDate: (date: string) => void;
  onChangeCertId: (id: string) => void;
  onGoToCourses: () => void;
  onSubmitExam: (score: number, total: number) => void;
  onClaimCertificate: (certId: string, studentName: string) => void;
  onRegisterCertificate: (certId: string, studentName: string) => void;
  onNotify: (msg: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function CertificateView({
  studentName,
  completionDate,
  certificateId,
  completedLessonsCount,
  bestExamScore,
  examAttempts,
  certificateClaimed,
  onChangeName,
  onChangeDate,
  onChangeCertId,
  onGoToCourses,
  onSubmitExam,
  onClaimCertificate,
  onRegisterCertificate,
  onNotify,
}: CertificateViewProps) {
  const [subtab, setSubtab] = useState<'mine' | 'exam' | 'verify'>('mine');
  const [isExporting, setIsExporting] = useState(false);

  // Final Exam state
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>(() =>
    FINAL_EXAM_QUESTIONS.map((q) => shuffleQuestionOptions(q)),
  );
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [lastExamScore, setLastExamScore] = useState<number | null>(null);

  // Verify Lookup state
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<
    | { status: 'idle' }
    | { status: 'found'; id: string; record: CertRecord }
    | { status: 'missing'; query: string }
  >({ status: 'idle' });

  const cardRef = useRef<HTMLDivElement>(null);

  const lessonsReady = completedLessonsCount >= TOTAL_LESSONS;
  const examPassed = bestExamScore >= EXAM_PASS_SCORE;
  const isEligible = isCertificateEligible(
    completedLessonsCount,
    TOTAL_LESSONS,
    bestExamScore,
    EXAM_PASS_SCORE,
  );
  const isUnlocked = certificateClaimed || isEligible;

  const displayName = studentName.trim() || 'Student Name';
  const displayDate = formatCertDate(completionDate);
  const displayId = certificateId.trim().toUpperCase() || 'AI2K27-TMP-1001';

  const handleStartRetakeExam = () => {
    setExamQuestions(FINAL_EXAM_QUESTIONS.map((q) => shuffleQuestionOptions(q)));
    setExamAnswers({});
    setExamSubmitted(false);
    setLastExamScore(null);
    setSubtab('exam');
  };

  const handleExamSubmit = () => {
    const answeredCount = Object.keys(examAnswers).length;
    if (answeredCount < examQuestions.length) {
      onNotify(`Please answer all ${examQuestions.length} questions (${answeredCount}/${examQuestions.length} done)`);
      return;
    }
    let correct = 0;
    for (const q of examQuestions) {
      if (examAnswers[q.id] === q.answer) correct += 1;
    }
    setLastExamScore(correct);
    setExamSubmitted(true);
    onSubmitExam(correct, examQuestions.length);
  };

  const handleClaim = () => {
    if (!isEligible) {
      onNotify('Complete 14/14 lessons and score 8/10+ on the Final Exam first');
      return;
    }
    const certId =
      certificateId && certificateId.trim() !== 'AI2K27-TMP-1001'
        ? certificateId.trim().toUpperCase()
        : generateCertificateId();
    onChangeCertId(certId);
    saveCertToRegistry(certId, {
      studentName: displayName,
      date: displayDate,
      issuer: 'tutor_manzeerpro',
      founder: 'MHD_MANZEER',
    });
    onClaimCertificate(certId, displayName);
    onNotify(`Certificate unlocked & registered (${certId})`);
  };

  const handleGenerateAndRegister = () => {
    if (!isUnlocked) {
      onNotify('Complete 14/14 lessons and pass the Final Exam (8/10+) to unlock');
      return;
    }
    const newId = generateCertificateId();
    onChangeCertId(newId);
    saveCertToRegistry(newId, {
      studentName: displayName,
      date: displayDate,
      issuer: 'tutor_manzeerpro',
      founder: 'MHD_MANZEER',
    });
    onRegisterCertificate(newId, displayName);
    onNotify(`Registered ${newId} in certificate registry`);
  };

  const handleDownloadPng = async () => {
    if (!isUnlocked) {
      onNotify('Pass the Final Exam (8/10+) and complete all lessons to download PNG');
      return;
    }
    if (!cardRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2.2,
        useCORS: true,
        backgroundColor: '#fcfaf4',
        logging: false,
      });
      const link = document.createElement('a');
      link.download = `AI-2K27-Certificate-${sanitizeFilename(displayName)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify('Certificate PNG downloaded');
    } catch {
      onNotify('PNG export unavailable — use Print / Save PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!isUnlocked) {
      onNotify('Pass the Final Exam (8/10+) and complete all lessons to print PDF');
      return;
    }
    window.print();
  };

  const runLookup = (rawQuery: string) => {
    const query = rawQuery.trim().toUpperCase();
    if (!query) {
      setVerifyResult({ status: 'missing', query: '' });
      return;
    }
    const registry = getCertRegistry();
    const record = registry[query];
    if (record) {
      setVerifyResult({ status: 'found', id: query, record });
    } else {
      setVerifyResult({ status: 'missing', query });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-brand-600">tutor_manzeerpro Credential</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
            Completion Certificate
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Complete 14 lessons, pass the 10-question Final Exam (8/10+), and claim your verified credential.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-200/70 p-1 w-fit max-w-full overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSubtab('mine')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              subtab === 'mine'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Certificate
          </button>
          <button
            type="button"
            onClick={() => setSubtab('exam')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              subtab === 'exam'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Final Exam (10 Q)
          </button>
          <button
            type="button"
            onClick={() => setSubtab('verify')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              subtab === 'verify'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Verify ID
          </button>
        </div>
      </div>

      {subtab === 'mine' && (
        <div className="space-y-5">
          {/* Certificate Eligibility Status */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Certificate Eligibility Status
                </h2>
                <p className="text-xs font-tamil text-slate-600 mt-0.5">
                  அனைத்து {TOTAL_LESSONS}/{TOTAL_LESSONS} பாடங்களையும் முடித்து, Final Exam-இல் {EXAM_PASS_SCORE}/10+ பெற்றால் மட்டுமே சான்றிதழை Claim &amp; Download செய்ய முடியும்.
                </p>
              </div>
              <span
                className={`text-xs font-bold ${
                  isUnlocked ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {certificateClaimed
                  ? 'Unlocked · Claimed'
                  : isEligible
                    ? 'Ready to Claim'
                    : 'Demo Preview'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                  lessonsReady
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-500">Step 1 · Lessons</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    {completedLessonsCount} / {TOTAL_LESSONS} completed (
                    {Math.round((completedLessonsCount / TOTAL_LESSONS) * 100)}%)
                  </div>
                </div>
                {lessonsReady ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <button
                    type="button"
                    onClick={onGoToCourses}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-brand-600 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <span>Go to Courses</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div
                className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                  examPassed
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-500">
                    Step 2 · Final Exam ({EXAM_PASS_SCORE}/10+)
                  </div>
                  <div
                    className="text-sm font-bold text-slate-900 tabular-nums"
                    data-testid="best-exam-score"
                  >
                    Best Score: {bestExamScore} / 10{' '}
                    {examPassed ? '· Passed' : `(Need ${EXAM_PASS_SCORE}+)`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubtab('exam')}
                  className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {examPassed ? 'Review Exam' : 'Start / Retake'}
                </button>
              </div>
            </div>

            {isEligible && !certificateClaimed && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleClaim}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  <span>Claim My Certificate</span>
                </button>
              </div>
            )}
          </section>

          {/* Controls */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="cert-input-name" className="block text-xs font-semibold text-slate-700">
                  Student Name
                </label>
                <input
                  id="cert-input-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cert-input-date" className="block text-xs font-semibold text-slate-700">
                  Completion Date
                </label>
                <input
                  id="cert-input-date"
                  type="date"
                  value={completionDate}
                  onChange={(e) => onChangeDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cert-input-id" className="block text-xs font-semibold text-slate-700">
                  Certificate ID
                </label>
                <input
                  id="cert-input-id"
                  type="text"
                  value={certificateId}
                  onChange={(e) => onChangeCertId(e.target.value.toUpperCase())}
                  placeholder="AI2K27-TMP-1001"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 uppercase focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleGenerateAndRegister}
                disabled={!isUnlocked}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  isUnlocked
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isUnlocked ? <Dices className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Register &amp; Save ID</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!isUnlocked || isExporting}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  isUnlocked
                    ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer disabled:opacity-60'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                {!isUnlocked ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : isExporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isExporting ? 'Rendering...' : 'Download PNG'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                disabled={!isUnlocked}
                className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  isUnlocked
                    ? 'bg-navy-900 hover:bg-navy-800 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isUnlocked ? <Printer className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Print / Save PDF</span>
              </button>
              {!isUnlocked && (
                <button
                  type="button"
                  onClick={() => setSubtab('exam')}
                  className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Take Final Exam (10 Q)</span>
                </button>
              )}
            </div>

            {!isUnlocked && (
              <p className="text-xs font-tamil text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                இது <strong>DEMO PREVIEW</strong> மட்டுமே. {TOTAL_LESSONS}/{TOTAL_LESSONS} பாடங்களை முடித்து, Final Exam-இல் {EXAM_PASS_SCORE}/10+ பெற்று <strong>Claim My Certificate</strong> செய்த பின்னரே Register / Download / Print திறக்கும்.
              </p>
            )}
          </section>

          {/* Archival A4 Landscape Certificate with explicit hex colors for reliable html2canvas PNG export */}
          <div className="w-full overflow-x-auto pb-2">
            <div
              id="certificate-print-card"
              ref={cardRef}
              className="cert-paper relative w-full min-w-[760px] max-w-[880px] mx-auto aspect-[1.414/1] rounded-2xl shadow-lg overflow-hidden flex flex-col justify-between p-5"
              style={{
                backgroundColor: '#fcfaf4',
                border: '1px solid rgba(201, 162, 39, 0.45)',
                color: '#0b192c',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3"
                style={{ border: '3px solid #0b192c' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[18px]"
                style={{ border: '1.5px solid #c9a227' }}
              />

              {!isUnlocked && (
                <div
                  className="relative z-20 mx-8 mt-4 rounded-lg py-1.5 px-4 text-center text-[11px] font-bold tracking-[0.18em] uppercase"
                  style={{
                    backgroundColor: 'rgba(180, 83, 9, 0.1)',
                    color: '#92400e',
                    border: '1px solid rgba(217, 119, 6, 0.35)',
                  }}
                >
                  DEMO PREVIEW · PASS FINAL EXAM TO CLAIM
                </div>
              )}

              <div className="relative z-10 flex-1 flex flex-col justify-between px-8 py-5">
                <div
                  className="flex items-center justify-between gap-4 pb-3.5"
                  style={{ borderBottom: '1px solid rgba(201, 162, 39, 0.4)' }}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-14 h-14 rounded-2xl p-[2.5px] shrink-0"
                      style={{
                        background:
                          'linear-gradient(135deg, #06b6d4 0%, #3b82f6 38%, #a855f7 72%, #ec4899 100%)',
                      }}
                    >
                      <div
                        className="w-full h-full rounded-[13px] flex items-center justify-center"
                        style={{ backgroundColor: '#080c14' }}
                      >
                        <svg viewBox="0 0 64 64" className="w-9 h-9" fill="none" aria-hidden="true">
                          <text
                            x="10"
                            y="45"
                            fill="#ffffff"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                            fontWeight="800"
                            fontSize="38"
                          >
                            A
                          </text>
                          <path
                            d="M39 34L52 21M52 21H42.5M52 21V30.5"
                            stroke="#38bdf8"
                            strokeWidth="4.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <div
                        className="text-[11px] font-bold tracking-[0.14em] uppercase"
                        style={{ color: '#a68216' }}
                      >
                        Presented by tutor_manzeerpro Agency
                      </div>
                      <div
                        className="text-xl font-extrabold font-display"
                        style={{ color: '#0b192c' }}
                      >
                        AI 2K27: Learn AI
                      </div>
                      <div className="text-[11px] font-tamil" style={{ color: '#475569' }}>
                        ஆழமான தமிழ் விளக்கங்களுடன் · 4 Modules · 14 Lessons
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-[10px] font-bold tracking-wider uppercase"
                      style={{ color: '#64748b' }}
                    >
                      Certificate ID
                    </div>
                    <div
                      className="text-sm font-mono font-bold tabular-nums"
                      style={{ color: '#0b192c' }}
                      data-testid="cert-card-id"
                    >
                      {displayId}
                    </div>
                  </div>
                </div>

                <div className="text-center my-auto py-3">
                  <p
                    className="text-[11px] font-bold uppercase tracking-[0.28em]"
                    style={{ color: '#a68216' }}
                  >
                    Official Recognition of Excellence
                  </p>
                  <h2
                    className="font-display text-3xl sm:text-4xl font-extrabold mt-1.5"
                    style={{ color: '#0b192c' }}
                  >
                    CERTIFICATE OF COMPLETION
                  </h2>
                  <p
                    className="font-serif italic text-sm mt-3"
                    style={{ color: '#475569' }}
                  >
                    This certificate is proudly presented to
                  </p>
                  <div
                    className="my-2 inline-block min-w-[340px] pb-1.5 px-6"
                    style={{ borderBottom: '2px solid rgba(11, 25, 44, 0.8)' }}
                  >
                    <div
                      className="font-serif text-3xl sm:text-4xl font-bold"
                      style={{ color: '#0b192c' }}
                      data-testid="cert-card-name"
                    >
                      {displayName}
                    </div>
                  </div>
                  <p
                    className="text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed mt-2"
                    style={{ color: '#334155' }}
                  >
                    for successfully completing all 14 lessons and passing the Final Certification
                    Exam of &ldquo;<strong>AI 2K27: Learn AI</strong>&rdquo; provided by{' '}
                    <strong>tutor_manzeerpro</strong>, demonstrating proficiency in AI Tools, 4-Part
                    Prompting, Daily AI Workflows, and Future-Proof AI Skills.
                  </p>
                </div>

                <div
                  className="grid grid-cols-3 items-end gap-4 pt-3"
                  style={{ borderTop: '1px solid rgba(201, 162, 39, 0.35)' }}
                >
                  <div className="text-left">
                    <div
                      className="pb-1 text-sm font-bold"
                      style={{
                        color: '#0b192c',
                        borderBottom: '1px solid rgba(11, 25, 44, 0.7)',
                      }}
                    >
                      {displayDate}
                    </div>
                    <div
                      className="text-[10px] font-bold uppercase tracking-wider mt-1"
                      style={{ color: '#64748b' }}
                    >
                      Date of Completion
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <svg viewBox="0 0 120 120" className="w-24 h-24" aria-label="Verified seal">
                      <circle cx="60" cy="60" r="54" fill="#c9a227" />
                      <circle cx="60" cy="60" r="49" fill="#0b192c" />
                      <circle
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke="#f3df8a"
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                      <text
                        x="60"
                        y="54"
                        textAnchor="middle"
                        fontFamily="Cinzel, serif"
                        fontSize="12"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        2K27
                      </text>
                      <text
                        x="60"
                        y="67"
                        textAnchor="middle"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontSize="6.3"
                        fontWeight="700"
                        fill="#f3df8a"
                      >
                        TUTOR_MANZEERPRO
                      </text>
                      <text
                        x="60"
                        y="78"
                        textAnchor="middle"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontSize="6"
                        fill="#cbd5e1"
                      >
                        VERIFIED SEAL
                      </text>
                    </svg>
                  </div>

                  <div className="flex flex-col items-end text-right">
                    <svg
                      viewBox="0 0 260 110"
                      className="w-40 h-14 -mb-1 overflow-visible"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M 88 73 C 70 84, 34 79, 26 57 C 19 37, 36 16, 62 18 C 85 20, 99 36, 95 57 C 92 71, 74 79, 59 73"
                        stroke="#0f172a"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 43 66 L 46 31 C 46 28, 49 28, 51 32 L 60 55 L 70 30 C 72 27, 75 28, 76 32 L 77 65"
                        stroke="#0f172a"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 77 65 C 83 68, 89 63, 93 57 C 96 52, 99 59, 98 63 C 97 67, 102 68, 107 61 C 110 56, 113 64, 113 66 C 116 68, 121 63, 125 56 C 127 51, 130 61, 131 65 C 135 67, 142 61, 145 52 C 149 38, 149 16, 149 11 C 149 8, 150 26, 150 48 C 150 67, 148 87, 143 96 C 138 104, 128 102, 126 93 C 124 83, 135 72, 155 64 C 169 58, 181 55, 189 54"
                        stroke="#0f172a"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <circle cx="199" cy="54" r="2.2" fill="#0f172a" />
                      <circle cx="211" cy="51" r="2.2" fill="#0f172a" />
                      <circle cx="223" cy="48" r="2.2" fill="#0f172a" />
                    </svg>
                    <div
                      className="w-44 mb-1"
                      style={{ borderBottom: '1px solid rgba(11, 25, 44, 0.8)' }}
                    />
                    <div className="text-sm font-extrabold" style={{ color: '#0b192c' }}>
                      MHD_MANZEER
                    </div>
                    <div className="text-[10px] font-serif italic" style={{ color: '#475569' }}>
                      Founder &amp; Lead Instructor, tutor_manzeerpro
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subtab === 'exam' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Final Certification Exam (10 Questions)
              </h2>
              <p className="text-xs font-tamil text-slate-600 mt-1">
                {EXAM_PASS_SCORE}/10 அல்லது அதற்கு மேல் மதிப்பெண் பெற்றால் Final Exam தேர்ச்சி (+50 XP போனஸ் முதல் தேர்ச்சிக்கு).
              </p>
            </div>
            <div className="flex items-center gap-4 tabular-nums shrink-0">
              <div>
                <div className="text-xs text-slate-500">Best Score</div>
                <div className="text-base font-extrabold text-brand-600">
                  {bestExamScore} / 10
                </div>
              </div>
              <div className="h-7 w-px bg-slate-200" />
              <div>
                <div className="text-xs text-slate-500">Attempts</div>
                <div className="text-base font-extrabold text-slate-900">{examAttempts}</div>
              </div>
            </div>
          </div>

          {examSubmitted && lastExamScore !== null && (
            <div
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                lastExamScore >= EXAM_PASS_SCORE
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
              data-testid="exam-result-banner"
            >
              <div>
                <div className="text-base font-extrabold">
                  {lastExamScore >= EXAM_PASS_SCORE
                    ? `Exam Passed! ${lastExamScore} / 10`
                    : `Score: ${lastExamScore} / 10 — Need ${EXAM_PASS_SCORE}+ to Pass`}
                </div>
                <p className="text-xs font-tamil mt-1">
                  {lastExamScore >= EXAM_PASS_SCORE
                    ? lessonsReady
                      ? 'அனைத்து 14 பாடங்களும் முடிந்துவிட்டன! இப்போது My Certificate சென்று சான்றிதழை Claim செய்யலாம்.'
                      : 'தேர்வு தேர்ச்சி! மீதமுள்ள பாடங்களையும் முடித்தால் சான்றிதழ் திறக்கும்.'
                    : 'கீழே உள்ள விளக்கங்களைப் படித்துவிட்டு மீண்டும் முயற்சிக்கவும்.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleStartRetakeExam}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Exam</span>
                </button>
                {lastExamScore >= EXAM_PASS_SCORE && (
                  <button
                    type="button"
                    onClick={() => setSubtab('mine')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Go to Certificate
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {examQuestions.map((item) => {
              const picked = examAnswers[item.id];
              return (
                <section
                  key={item.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                >
                  <h3 className="text-sm sm:text-base font-bold font-tamil text-slate-900">
                    {item.q}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.options.map((opt, oIdx) => {
                      const isSelected = picked === oIdx;
                      const isRight = oIdx === item.answer;
                      let style =
                        'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
                      if (examSubmitted) {
                        if (isRight) {
                          style = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                        } else if (isSelected) {
                          style = 'bg-rose-50 border-rose-400 text-rose-950';
                        } else {
                          style = 'bg-slate-50 border-slate-200 text-slate-500';
                        }
                      } else if (isSelected) {
                        style = 'bg-brand-50 border-brand-600 text-brand-700';
                      }

                      return (
                        <button
                          key={`${item.id}-${oIdx}`}
                          type="button"
                          disabled={examSubmitted}
                          onClick={() =>
                            setExamAnswers((prev) => ({ ...prev, [item.id]: oIdx }))
                          }
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold font-tamil flex items-center justify-between gap-2 transition-colors ${
                            examSubmitted ? 'cursor-default' : 'cursor-pointer'
                          } ${style}`}
                        >
                          <span>
                            <strong className="mr-2 font-mono">{OPTION_LETTERS[oIdx]}.</strong>
                            {opt}
                          </span>
                          {examSubmitted && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                          {examSubmitted && isSelected && !isRight && (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {examSubmitted && (
                    <p className="text-xs font-tamil text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                      <strong>விளக்கம்:</strong> {item.explain}
                    </p>
                  )}
                </section>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-5">
            <span className="text-xs font-semibold text-slate-600 tabular-nums">
              Answered: {Object.keys(examAnswers).length} / {examQuestions.length}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleStartRetakeExam}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Shuffle &amp; Reset</span>
              </button>
              {!examSubmitted && (
                <button
                  type="button"
                  onClick={handleExamSubmit}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold cursor-pointer"
                >
                  Submit Final Exam
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {subtab === 'verify' && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">Certificate Registry Lookup</h2>
              <p className="text-xs text-slate-600 mt-1">
                Enter a Certificate ID or click a sample record:{' '}
                <button
                  type="button"
                  onClick={() => {
                    setVerifyInput('AI2K27-TMP-1001');
                    runLookup('AI2K27-TMP-1001');
                  }}
                  className="font-mono font-bold text-brand-600 hover:underline cursor-pointer"
                >
                  AI2K27-TMP-1001
                </button>
                {' · '}
                <button
                  type="button"
                  onClick={() => {
                    setVerifyInput('AI2K27-TMP-2026');
                    runLookup('AI2K27-TMP-2026');
                  }}
                  className="font-mono font-bold text-brand-600 hover:underline cursor-pointer"
                >
                  AI2K27-TMP-2026
                </button>
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLookup(verifyInput);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="verify-id-input" className="sr-only">
              Certificate ID
            </label>
            <input
              id="verify-id-input"
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value.toUpperCase())}
              placeholder="Enter Certificate ID (e.g., AI2K27-TMP-1001)"
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold uppercase text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span>Verify</span>
            </button>
          </form>

          {verifyResult.status === 'found' && (
            <div
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 space-y-1.5"
              data-testid="verify-result"
            >
              <div className="font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Verified Certificate ({verifyResult.id})</span>
              </div>
              <div>
                <strong>Student:</strong> {verifyResult.record.studentName}
              </div>
              <div>
                <strong>Date:</strong> {verifyResult.record.date}
              </div>
              <div>
                <strong>Issuer:</strong> {verifyResult.record.issuer} · <strong>Founder:</strong>{' '}
                {verifyResult.record.founder}
              </div>
            </div>
          )}

          {verifyResult.status === 'missing' && (
            <div
              className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 font-semibold flex items-center gap-2"
              data-testid="verify-result"
            >
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                No verified record found for &ldquo;{verifyResult.query || 'empty'}&rdquo;.
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
