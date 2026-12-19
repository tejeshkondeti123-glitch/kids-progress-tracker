import React, { useState } from 'react';
import { learningEvidence } from '../services/learningEvidence';

export default function LearningInsights({ data, classId, initialStudentId = '' }) {
  const students = data.students.filter((student) => student.classIds.includes(classId));
  const [selected, setSelected] = useState(initialStudentId);
  const studentId = students.some((student) => student.id === selected) ? selected : students[0]?.id;
  const all = students.map((student) => ({ student, topics: learningEvidence(data, student.id, classId) }));
  const topics = all.find((item) => item.student.id === studentId)?.topics || [];
  const classTopics = new Map();
  all.forEach(({ topics: entries }) => entries.forEach((entry) => {
    const group = classTopics.get(entry.key) || [];
    group.push(entry);
    classTopics.set(entry.key, group);
  }));
  const minutes = topics.reduce((sum, topic) => sum + topic.attempts.reduce((n, row) => n + (row.attempt.durationSeconds || 0), 0), 0);
  return <>
    <section className="school-panel">
      <h2>Class learning overview</h2>
      <div className="insight-metrics"><span><b>{students.length}</b> students</span><span><b>{all.filter((item) => item.topics.length).length}</b> with activity</span></div>
      {!classTopics.size && <p>Class insights appear after students submit activities.</p>}
      {[...classTopics].map(([topic, entries]) => {
        const needs = entries.filter((entry) => entry.status === 'Needs practice').length;
        const limited = entries.filter((entry) => entry.status === 'More evidence needed').length;
        return <article className="school-result-detail" key={topic}><strong>{topic}</strong>
          <p>{needs} of {entries.length} students with records need practice · {limited} need more evidence</p>
          <p>{needs >= 3 && needs >= entries.length / 2 ? 'Consider revisiting this topic with the class.' : needs ? 'Consider small-group or individual practice.' : 'Continue observing understanding.'}</p>
        </article>;
      })}
    </section>
    <section className="school-panel">
      <h2>Student learning journey</h2>
      <label>Student<select value={studentId || ''} onChange={(event) => setSelected(event.target.value)}>{students.map((student) => <option key={student.id} value={student.id}>{student.alias}</option>)}</select></label>
      <StudentInterests student={students.find((student) => student.id === studentId)} />
      {!topics.length && <p>More evidence is needed. No activities recorded yet.</p>}
      {!!topics.length && <div className="insight-metrics"><span><b>{topics.reduce((sum, topic) => sum + topic.attempts.length, 0)}</b> activities</span><span><b>{Math.round(minutes / 60)}</b> minutes</span></div>}
      {topics.map((topic) => <article className="school-result-detail" key={topic.key}>
        <strong>{topic.key}</strong><p>{topic.status} · {topic.correct}/{topic.checks} distinct independent questions correct</p>
        <p>{topic.guided} guided practice activities recorded.</p>
        {topic.skills.filter((skill) => skill.missed).map((skill) => <p key={skill.skill}>Revisit {skill.skill} · {skill.missed} missed question(s).</p>)}
        <p>{topic.status === 'More evidence needed' ? 'Collect more independent answers before drawing a conclusion.' : topic.status === 'Needs practice' ? 'Try a worked example, then assign fresh independent questions on this skill.' : 'Continue the class lesson and check understanding with new questions.'}</p>
        <details><summary>Activity timeline</summary>{topic.attempts.map(({ attempt, lesson }) => <p key={attempt.id}>{new Date(attempt.submittedAt).toLocaleDateString()} · {lesson.kind === 'support' || lesson.kind === 'library' ? 'Practice' : 'Independent'} · {attempt.score}/{attempt.total}</p>)}</details>
      </article>)}
      {data.notes.filter((note) => note.studentId === studentId).map((note) => <article className="school-result-detail" key={note.id}><strong>Home observation</strong><p>{note.note}</p></article>)}
      <p className="school-hint">These are suggestions based on recorded answers. Review the questions and classroom observations before making a teaching decision.</p>
    </section>
  </>;
}

function StudentInterests({ student }) {
  const profile = student?.profile;
  if (!profile) return <p className="school-hint">No interests shared yet.</p>;
  return <article className="school-result-detail"><strong>Interests and activities</strong>
    {[['Interests', profile.interests], ['Hobbies', profile.hobbies], ['Favourites', profile.favourites]].map(([label, values]) =>
      <p key={label}><b>{label}</b> ? {values?.length ? values.join(', ') : 'Not shared'}</p>)}
    <small>Use these preferences when planning classroom and extracurricular activities.</small>
  </article>;
}
