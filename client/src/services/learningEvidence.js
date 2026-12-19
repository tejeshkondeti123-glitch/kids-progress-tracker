export function learningEvidence(data, studentId, classId) {
  const topics = new Map();
  const lessons = data.lessons.filter((lesson) => lesson.classId === classId);
  const attempts = data.attempts.filter((attempt) => attempt.studentId === studentId)
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  for (const attempt of attempts) {
    const lesson = lessons.find((item) => item.id === attempt.lessonId);
    if (!lesson) continue;
    const key = lesson.subject + ' · ' + lesson.topic;
    if (!topics.has(key)) topics.set(key, { key, subject: lesson.subject, topic: lesson.topic, checks: new Map(), guided: 0, attempts: [] });
    const topic = topics.get(key);
    topic.attempts.push({ attempt, lesson });
    if (lesson.kind === 'support' || lesson.kind === 'library') { topic.guided += 1; continue; }
    lesson.questions.forEach((question, index) => {
      const prompt = String(question.prompt || '').trim().toLocaleLowerCase();
      if (!prompt || typeof attempt.correct?.[index] !== 'boolean') return;
      topic.checks.set(prompt, { correct: attempt.correct[index], skill: question.skill?.trim() || lesson.topic });
    });
  }
  return [...topics.values()].map((topic) => {
    const checks = [...topic.checks.values()];
    const correct = checks.filter((item) => item.correct).length;
    const missed = checks.length - correct;
    const status = checks.length < 3 ? 'More evidence needed' : missed >= 2 && correct / checks.length < 0.7 ? 'Needs practice' : correct / checks.length >= 0.8 ? 'Understanding well' : 'Developing';
    const skills = new Map();
    checks.forEach((check) => {
      const item = skills.get(check.skill) || { correct: 0, missed: 0 };
      item[check.correct ? 'correct' : 'missed'] += 1;
      skills.set(check.skill, item);
    });
    return { ...topic, checks: checks.length, correct, missed, status, skills: [...skills].map(([skill, counts]) => ({ skill, ...counts })) };
  });
}
