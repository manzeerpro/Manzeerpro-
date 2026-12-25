import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPromptOutput,
  calculateProgress,
  evaluateQuiz,
  filterTools,
  formatCertDate,
  formatTimer,
  generateCertificateId,
  generateOtpCode,
  getInitials,
  getUserStateKey,
  isCertificateEligible,
  isValidEmail,
  sanitizeFilename,
  shuffleQuestionOptions,
} from './studyLogic';
import { AI_TOOLS, EXAM_PASS_SCORE, FINAL_EXAM_QUESTIONS, QUIZZES, TOTAL_LESSONS } from '../data/curriculum';

test('calculateProgress computes rounded percentages and clamps values', () => {
  assert.equal(calculateProgress(0, 14), 0);
  assert.equal(calculateProgress(7, 14), 50);
  assert.equal(calculateProgress(14, 14), 100);
  assert.equal(calculateProgress(20, 14), 100);
  assert.equal(calculateProgress(-2, 14), 0);
  assert.equal(calculateProgress(3, 0), 0);
});

test('formatTimer renders MM:SS safely', () => {
  assert.equal(formatTimer(300), '05:00');
  assert.equal(formatTimer(293), '04:53');
  assert.equal(formatTimer(9), '00:09');
  assert.equal(formatTimer(0), '00:00');
  assert.equal(formatTimer(-5), '00:00');
});

test('isCertificateEligible requires 14/14 lessons and 8/10+ exam score', () => {
  assert.equal(TOTAL_LESSONS, 14);
  assert.equal(FINAL_EXAM_QUESTIONS.length, 10);
  assert.equal(isCertificateEligible(14, 14, 8, EXAM_PASS_SCORE), true);
  assert.equal(isCertificateEligible(14, 14, 10, EXAM_PASS_SCORE), true);
  assert.equal(isCertificateEligible(13, 14, 10, EXAM_PASS_SCORE), false);
  assert.equal(isCertificateEligible(14, 14, 7, EXAM_PASS_SCORE), false);
  assert.equal(isCertificateEligible(0, 14, 0, EXAM_PASS_SCORE), false);
});

test('shuffleQuestionOptions preserves correct answer mapping', () => {
  const original = QUIZZES[0];
  const correctText = original.options[original.answer];
  const shuffled = shuffleQuestionOptions(original, () => 0.1);
  assert.equal(shuffled.options.length, original.options.length);
  assert.equal(shuffled.options[shuffled.answer], correctText);
});

test('buildPromptOutput scores 25 points per filled field and formats cleanly', () => {
  const empty = buildPromptOutput({ role: '', task: '   ', context: '', format: '' });
  assert.equal(empty.score, 0);
  assert.equal(empty.statusLabel, 'Empty');
  assert.equal(empty.text, '');

  const half = buildPromptOutput({ role: 'Mentor', task: 'Explain AI', context: '', format: '' });
  assert.equal(half.score, 50);
  assert.equal(half.statusLabel, 'Developing');
  assert.equal(half.text, 'Role: Act as a Mentor.\nTask: Explain AI.');

  const full = buildPromptOutput({
    role: 'Mentor',
    task: 'Explain AI',
    context: 'Beginner',
    format: 'Table',
  });
  assert.equal(full.score, 100);
  assert.equal(full.statusLabel, 'Complete');
});

test('filterTools filters correctly across all 10 live tools and 5 categories', () => {
  assert.equal(filterTools(AI_TOOLS, 'all').length, 10);
  assert.equal(filterTools(AI_TOOLS, 'writing').length, 2);
  assert.equal(filterTools(AI_TOOLS, 'image').length, 2);
  assert.equal(filterTools(AI_TOOLS, 'coding').length, 2);
  assert.equal(filterTools(AI_TOOLS, 'productivity').length, 2);
  assert.equal(filterTools(AI_TOOLS, 'study').length, 2);
  assert.equal(filterTools(AI_TOOLS, 'study')[0].name, 'NotebookLM');
});

test('evaluateQuiz counts answered, correct, and percentage across 4 live quiz questions', () => {
  const none = evaluateQuiz(QUIZZES, {});
  assert.deepEqual(none, { answeredCount: 0, correctCount: 0, scorePct: 0, totalCount: 4 });

  const mixed = evaluateQuiz(QUIZZES, { q1: 0, q2: 0, q3: 0, q4: 0 });
  assert.equal(mixed.answeredCount, 4);
  assert.equal(mixed.correctCount, 3);
  assert.equal(mixed.scorePct, 75);
});

test('isValidEmail validates basic email addresses', () => {
  assert.equal(isValidEmail('student@example.com'), true);
  assert.equal(isValidEmail('  name+tag@domain.co.in  '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail(''), false);
});

test('getInitials extracts up to 2 uppercase letters', () => {
  assert.equal(getInitials('Manzeer Ahamed'), 'MA');
  assert.equal(getInitials('Priya'), 'P');
  assert.equal(getInitials(''), 'G');
});

test('getUserStateKey isolates persisted state per email account', () => {
  assert.equal(getUserStateKey(null), 'ai2k27_study_state_v3');
  assert.equal(
    getUserStateKey({ name: 'Guest', email: 'guest', isGuest: true, loggedInAt: '' }),
    'ai2k27_study_state_v3',
  );
  assert.equal(
    getUserStateKey({ name: 'Asha', email: 'Asha.K@Example.com', isGuest: false, loggedInAt: '' }),
    'ai2k27_study_state_v3_asha_k_example_com',
  );
});

test('formatCertDate, generateCertificateId, generateOtpCode, and sanitizeFilename', () => {
  assert.equal(formatCertDate('2026-12-25'), 'December 25, 2026');
  assert.equal(formatCertDate(''), 'December 25, 2026');
  assert.equal(generateCertificateId(() => 0.5), 'AI2K27-TMP-5500');
  assert.equal(generateOtpCode(() => 0.123456), '211110');
  assert.equal(sanitizeFilename('Manzeer Ahamed / 2027!'), 'Manzeer_Ahamed_2027_');
});
