import React, { useMemo, useState } from 'react';
import InteractiveQuestion from './InteractiveQuestion';
import { answerMatches, libraryForGrade, recordLibraryPractice } from '../services/activityLibrary';
import { topicEnabled } from '../services/schoolWorkspaceStore';

export default function StudentActivityLibrary({ data, studentId, classId, update, disabled }) {
  const classroom = data.classes.find((item) => item.id === classId);
  const activities = useMemo(() => classroom ? libraryForGrade(classroom.grade).filter((item) => topicEnabled(data, item.grade, item.subject, item.title)) : [], [classroom?.grade, data.academicPlans]);
  const subjects = [...new Set(activities.map((item) => item.subject))];
  const [subject, setSubject] = useState('All subjects');
  const [active, setActive] = useState(null);
  const [notice, setNotice] = useState('');
  const [started, setStarted] = useState(0);
  const begin = (activity) => { setActive(activity); setStarted(Date.now()); setNotice(''); };
  const finish = (answers, hints) => {
    const result = update((old) => recordLibraryPractice(old, {
      activity: active, studentId, classId, answers, hints, durationSeconds: (Date.now() - started) / 1000
    }));
    if (!result) return;
    setNotice('Practice saved: ' + result.attempt.score + '/' + result.attempt.total + ' correct. Choose another activity or try this one again.');
    setActive(null);
  };
  if (!classroom) return <section className="school-panel"><h2>Activity library</h2><p>Choose a student with a class first.</p></section>;
  return <section className="school-panel library-panel">
    <h2>Built-in activity library</h2>
    <p>Explore Class {classroom.grade} activities, even when your teacher has not assigned a lesson.</p>
    {active ? <ActivityPlayer key={active.id} activity={active} onFinish={finish} onExit={() => setActive(null)} /> : <>
      {notice && <p role="status" className="school-message">{notice}</p>}
      {!activities.length && <p>No built-in activities are enabled for this class yet.</p>}
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>
        <option>All subjects</option>{subjects.map((item) => <option key={item}>{item}</option>)}
      </select></label>
      <div className="library-cards">{activities.filter((item) => subject === 'All subjects' || item.subject === subject).map((item) =>
        <article className="library-card" key={item.id}><span aria-hidden="true">{item.icon}</span>
          <small>{item.subject} · Class {item.grade}</small><strong>{item.title}</strong>
          <button type="button" disabled={disabled} onClick={() => begin(item)}>Start activity</button>
        </article>)}</div>
    </>}
  </section>;
}

function ActivityPlayer({ activity, onFinish, onExit }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [hints, setHints] = useState({});
  const task = activity.tasks[step];
  const answer = answers[step];
  const defaultOrder = task.type === 'sequence' ? task.choices.map((_, index) => (index + 1) % task.choices.length) : undefined;
  const canCheck = task.type === 'sequence' || (task.type === 'matching' ? Array.isArray(answer) && answer.every((value) => value >= 0) : answer !== undefined && String(answer).trim() !== '');
  const correct = checked && answerMatches(task, answer);
  const check = () => {
    if (task.type === 'sequence' && answer === undefined) setAnswers((old) => ({ ...old, [step]: defaultOrder }));
    setChecked(true);
  };
  const next = () => {
    if (step === activity.tasks.length - 1) { onFinish(answers, hints); return; }
    setStep((n) => n + 1); setChecked(false);
  };
  return <div className="activity-player">
    <button type="button" className="school-back-button" onClick={onExit}>Back to library</button>
    <h3>{activity.icon} {activity.title}</h3>
    <p>Activity {step + 1} of {activity.tasks.length}</p>
    <progress value={step + (checked ? 1 : 0)} max={activity.tasks.length} aria-label="Activity progress" />
    <fieldset className="school-question-editor" disabled={checked}>
      <legend>{task.prompt}</legend>
      {task.visual && <div className="activity-visual">{task.visual.map((line, index) => <span key={index}>{line}</span>)}</div>}
      <InteractiveQuestion question={task} index={'library-' + step} value={answer ?? defaultOrder} onChange={(value) => setAnswers((old) => ({ ...old, [step]: value }))} />
    </fieldset>
    {!checked && <div className="activity-buttons">
      <button type="button" onClick={() => setHints((old) => ({ ...old, [step]: true }))}>Show hint</button>
      <button type="button" disabled={!canCheck} onClick={check}>Check answer</button>
    </div>}
    {hints[step] && !checked && <p role="status">Hint · Read the question carefully and look at the examples.</p>}
    {checked && <><p role="status" className="activity-feedback"><strong>{correct ? 'Well done!' : 'Keep practising.'}</strong> {task.explanation}</p>
      <button type="button" onClick={next}>{step === activity.tasks.length - 1 ? 'Finish and save' : 'Next activity'}</button></>}
  </div>;
}
