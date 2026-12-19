import React, { useMemo, useState } from 'react';

const score = (attempt) => attempt.total ? Math.round(100 * attempt.score / attempt.total) : null;

export default function LearningInsights({ data, classId }) {
  const students = data.students.filter((student) => student.classIds.includes(classId));
  const [selected, setSelected] = useState('');
  const studentId = students.some((student) => student.id === selected) ? selected : students[0]?.id;
  const lessons = data.lessons.filter((lesson) => lesson.classId === classId);
  const rows = useMemo(() => data.attempts.filter((attempt) => attempt.studentId === studentId && lessons.some((lesson) => lesson.id === attempt.lessonId))
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
    .map((attempt) => ({ attempt, lesson: lessons.find((lesson) => lesson.id === attempt.lessonId) })), [data, studentId, classId]);
  const gaps = new Map();
  const strengths = new Set();
  rows.forEach(({ attempt, lesson }) => lesson.questions.forEach((question, i) => {
    const label = lesson.subject + ' · ' + lesson.topic + ' · ' + question.prompt;
    if (attempt.correct[i]) { strengths.add(label); gaps.delete(label); }
    else { gaps.set(label, (gaps.get(label) || 0) + 1); strengths.delete(label); }
  }));
  const comparable = rows.filter(({ attempt }) => score(attempt) !== null);
  const minutes = Math.round(rows.reduce((sum, row) => sum + (row.attempt.durationSeconds || 0), 0) / 60);
  return <section className="school-panel">
    <h2>Student learning insights</h2>
    <label>Student<select value={studentId || ''} onChange={(event) => setSelected(event.target.value)}>{students.map((student) => <option key={student.id} value={student.id}>{student.alias}</option>)}</select></label>
    {!rows.length ? <p>Insights appear after the student completes an activity.</p> : <>
      <div className="insight-metrics"><span><b>{rows.length}</b> activities</span><span><b>{minutes}</b> minutes</span></div>
      <h3>Learning in order</h3>
      {rows.map(({ attempt, lesson }) => <article className="school-result-detail" key={attempt.id}>
        <strong>{lesson.topic} · {score(attempt) === null ? 'No score' : score(attempt) + '%'}</strong>
        <small>{lesson.subject} · {new Date(attempt.submittedAt).toLocaleDateString()}</small>
      </article>)}
      <h3>Demonstrated strengths</h3>
      {strengths.size ? [...strengths].map((item) => <p key={item}>{item}</p>) : <p>More evidence is needed.</p>}
      <h3>Areas to revisit</h3>
      {gaps.size ? [...gaps].map(([item, count]) => <article className="school-suggestion" key={item}><strong>{item}</strong><p>Revisit the example and check the skill with a fresh question. Missed {count} time(s).</p></article>) : <p>No outstanding missed questions in these records.</p>}
      <h3>Progress by topic</h3>
      {[...new Set(comparable.map(({ lesson }) => lesson.subject + ' · ' + lesson.topic))].map((topic) => {
        const entries = comparable.filter(({ lesson }) => lesson.subject + ' · ' + lesson.topic === topic);
        const change = score(entries.at(-1).attempt) - score(entries[0].attempt);
        return <p key={topic}><strong>{topic}</strong> · {entries.length < 2 ? 'First result' : (change > 0 ? '+' : '') + change + ' percentage points from first to latest'}</p>;
      })}
      {data.notes.filter((note) => note.studentId === studentId).map((note) => <article className="school-result-detail" key={note.id}><strong>Home observation</strong><p>{note.note}</p></article>)}
    </>}
  </section>;
}
