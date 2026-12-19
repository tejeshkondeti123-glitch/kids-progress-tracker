import { BUILTIN_ACTIVITIES } from './builtinActivities.js';
import { STARTER_LESSONS, starterQuestions } from './starterLessonContent.js';

export function libraryForGrade(grade) {
  const featured = BUILTIN_ACTIVITIES.filter((item) => item.grade === Number(grade));
  const starters = STARTER_LESSONS.filter((item) => item.grade === Number(grade)).map((unit) => ({
    id: 'library-' + unit.id, grade: unit.grade, subject: unit.subject, title: unit.topic,
    icon: ({ Mathematics: '🔢', English: '📖', Hindi: '🔤', EVS: '🌱', Science: '🔬' })[unit.subject] || '🎨',
    tasks: starterQuestions(unit).map((question) => ({ ...question, explanation: unit.explanation }))
  }));
  return [...featured, ...starters];
}

export function answerMatches(task, answer) {
  if (task.type === 'matching' || task.type === 'sequence') {
    return Array.isArray(answer) && answer.length === task.answer.length && task.answer.every((value, index) => value === answer[index]);
  }
  if (task.type === 'fill_blank') return String(answer ?? '').trim().toLocaleLowerCase() === String(task.answer).trim().toLocaleLowerCase();
  return answer === task.answer;
}

export function recordLibraryPractice(data, { activity, studentId, classId, answers, hints, durationSeconds }) {
  if (!data.students.some((student) => student.id === studentId && student.classIds.includes(classId))) {
    throw new Error('Choose a student and class first.');
  }
  const makeId = () => crypto.randomUUID();
  const now = new Date().toISOString();
  const questions = activity.tasks.map(({ visual, ...task }) => task);
  const lesson = {
    id: makeId(), classId, grade: activity.grade, subject: activity.subject, topic: activity.title,
    kind: 'library', target: studentId, status: 'practice', questions, minutes: 15,
    source: 'Built-in activity library', createdAt: now, taughtOn: now.slice(0, 10)
  };
  const correct = questions.map((task, index) => answerMatches(task, answers[index]));
  const attempt = {
    id: makeId(), sessionId: makeId(), lessonId: lesson.id, studentId, answers, correct,
    hintsUsed: Object.values(hints).filter(Boolean).length, score: correct.filter(Boolean).length, total: correct.length,
    durationSeconds: Math.max(0, Math.round(durationSeconds)), submittedAt: now
  };
  return { data: { ...data, lessons: [...data.lessons, lesson], attempts: [...data.attempts, attempt] }, attempt };
}
