const dayKey = (date) => date.toISOString().slice(0, 10);

export function makeFamilyUpdate(data, studentId, period, now = new Date()) {
  const student = data.students.find((item) => item.id === studentId);
  if (!student) return '';
  const start = new Date(now);
  if (period === 'weekly') start.setUTCDate(start.getUTCDate() - 6);
  const first = dayKey(start);
  const last = dayKey(now);
  const history = data.attempts
    .filter((attempt) => attempt.studentId === studentId && attempt.submittedAt.slice(0, 10) <= last)
    .map((attempt) => ({ attempt, lesson: data.lessons.find((lesson) => lesson.id === attempt.lessonId) }))
    .filter(({ lesson }) => lesson?.status === 'released')
    .sort((a, b) => a.attempt.submittedAt.localeCompare(b.attempt.submittedAt));
  const released = history.filter(({ attempt }) => attempt.submittedAt.slice(0, 10) >= first);
  if (!released.length) return '';
  const lines = [
    period === 'weekly' ? 'Weekly learning update' : 'Daily learning update',
    student.alias + ' | ' + (period === 'weekly' ? first + ' to ' + last : last),
    ''
  ];
  const minutes = Math.round(released.reduce((sum, item) => sum + (item.attempt.durationSeconds || 0), 0) / 60);
  lines.push(released.length + ' completed activities | ' + minutes + ' minutes');
  const previous = new Map();
  for (const { attempt, lesson } of history) {
    const score = attempt.total ? Math.round(100 * attempt.score / attempt.total) : null;
    const key = lesson.subject + ':' + lesson.topic;
    const prior = previous.get(key);
    if (attempt.submittedAt.slice(0, 10) >= first) {
      const missed = lesson.questions.filter((_, index) => !attempt.correct[index]).map((q) => q.prompt);
      lines.push('', lesson.subject + ' - ' + lesson.topic + ' (' + attempt.submittedAt.slice(0, 10) + ')');
      if (score !== null) lines.push('Check-up: ' + attempt.score + '/' + attempt.total + ' (' + score + '%)');
      if (prior !== undefined && score !== null) {
        const difference = score - prior;
        lines.push('Change from previous result: ' + (difference > 0 ? '+' : '') + difference + ' percentage points.');
      }
      const peers = data.attempts.filter((item) => item.lessonId === lesson.id && item.total > 0);
      if (peers.length >= 3) {
        const average = Math.round(peers.reduce((sum, item) => sum + 100 * item.score / item.total, 0) / peers.length);
        lines.push('Class average: ' + average + '%');
      }
      if (missed.length) {
        lines.push('Questions to revisit: ' + missed.slice(0, 3).join(' / '));
        lines.push('Try a worked example together, then check understanding again.');
      } else if (attempt.total) lines.push('All check-up answers were correct.');
    }
    if (score !== null) previous.set(key, score);
  }
  lines.push('', 'Please share any observations from home with the teacher.');
  return lines.join('\n');
}
