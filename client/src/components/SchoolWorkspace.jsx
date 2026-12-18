import React, { useEffect, useMemo, useRef, useState } from 'react';
import { STARTER_LESSONS, starterQuestions } from '../services/starterLessonContent';
import {
  addClass, addMaterial, addNote, assignLesson, buildStarterQuestions, getPdfFile, joinClass, loadWorkspace,
  openPdf, promoteStudent, releaseLesson, saveWorkspace, startAttempt, storePdf, submitAttempt,
} from '../services/schoolWorkspaceStore';

const SUBJECTS = ['English', 'Hindi', 'Mathematics', 'EVS', 'Science', 'Social Science', 'Computer Literacy', 'Arts', 'Music', 'Physical Education'];
const ROLES = ['Administrator', 'Teacher', 'Student', 'Parent', 'Materials'];
const dateKey = () => new Date().toISOString().slice(0, 10);
const displayDate = (value) => new Date(value).toLocaleDateString();
const percent = (attempt) => attempt.total ? Math.round(100 * attempt.score / attempt.total) : 0;
const emptyQuestions = () => [
  { type: 'multiple_choice', prompt: '', choices: ['', '', ''], answer: 0 },
  { type: 'true_false', prompt: '', choices: ['True', 'False'], answer: true },
  { type: 'fill_blank', prompt: '', choices: [], answer: '' },
];

export default function SchoolWorkspace({ onBack }) {
  const [data, setData] = useState(loadWorkspace);
  const [role, setRole] = useState('Teacher');
  const [message, setMessage] = useState('');
  useEffect(() => {
    try { saveWorkspace(data); } catch { setMessage('This browser could not save the workspace. Check available device storage.'); }
  }, [data]);
  const update = (action, notice) => {
    try {
      const next = action(data);
      setData(next?.data || next);
      if (notice) setMessage(notice);
      return next;
    } catch (error) { setMessage(error.message || 'Could not save the change.'); return null; }
  };
  return <main className="school-workspace">
    <header className="school-topbar"><button className="school-back-button" onClick={onBack}>← Workspaces</button><div><span className="school-eyebrow">CLASSROOM + FAMILY LEARNING</span><h1>School workspace</h1></div></header>
    <div className="school-local-notice"><strong>Practice workspace</strong><span>Changes and sample records are saved on this device only. Use fictional student names here.</span></div>
    <nav className="school-tabs" aria-label="Workspace previews">{ROLES.map((item) => <button key={item} className={role === item ? 'active' : ''} onClick={() => { setRole(item); setMessage(''); }}>{item}</button>)}</nav>
    {message && <p className="school-message" role="status">{message}</p>}
    {role === 'Administrator' && <AdminWorkspace data={data} update={update} setData={setData} setMessage={setMessage} />}
    {role === 'Teacher' && <TeacherWorkspace data={data} update={update} setData={setData} setMessage={setMessage} />}
    {role === 'Student' && <StudentWorkspace data={data} update={update} />}
    {role === 'Parent' && <ParentWorkspace data={data} update={update} />}
    {role === 'Materials' && <MaterialsWorkspace data={data} setMessage={setMessage} />}
    <footer className="school-footer">Original starter lessons are planning aids. Confirm alignment with your school’s current CBSE plan and use PDFs you have permission to use.</footer>
  </main>;
}

function AdminWorkspace({ data, update, setData, setMessage }) {
  const [studentId, setStudentId] = useState('');
  const [classId, setClassId] = useState('');
  const [grade, setGrade] = useState(1);
  const [subject, setSubject] = useState('Mathematics');
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const addRoom = (event) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    update((current) => addClass(current, { name: form.get('name'), grade: form.get('grade'), teacher: form.get('teacher'), academicYear: form.get('year') }), 'Class created. Its code is shown below.');
    event.currentTarget.reset();
  };
  const upload = async (event) => {
    event.preventDefault();
    try {
      if (!file) throw new Error('Choose a PDF first.');
      const pdfId = await storePdf(file);
      const next = addMaterial(data, { title: title.trim(), grade, subject, pdfId, fileName: file.name, owner: 'School' });
      setData(next.data); setFile(null); setTitle(''); event.currentTarget?.reset();
      setMessage('Shared school PDF saved on this device.');
    } catch (error) { setMessage(error.message); }
  };
  return <div className="school-grid">
    <section className="school-panel"><h2>Classes and teachers</h2><form onSubmit={addRoom}>
      <label>Class name<input name="name" required placeholder="Class 2 A" /></label>
      <label>Grade<select name="grade">{[1,2,3,4,5,6].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Teacher label<input name="teacher" required placeholder="Teacher B" /></label>
      <label>Academic year<input name="year" required placeholder="2026-27" /></label><button>Create class</button>
    </form><div className="school-list">{data.classes.map((item) => <article className="school-row" key={item.id}><div><strong>{item.name}</strong><small>{item.teacher} · {item.year}</small></div><code>{item.code}</code></article>)}</div></section>
    <section className="school-panel"><h2>Move a student to a new class</h2><p>Earlier records stay with the sample student.</p><form onSubmit={(event) => { event.preventDefault(); update((current) => promoteStudent(current, studentId, classId), 'Class history updated.'); }}>
      <label>Sample student<select required value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">Choose student</option>{data.students.map((item) => <option key={item.id} value={item.id}>{item.alias}</option>)}</select></label>
      <label>New class<select required value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Choose class</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.year}</option>)}</select></label><button>Save new class</button>
    </form></section>
    <section className="school-panel"><h2>Shared school PDFs</h2><p>Add school-approved material for teachers to reference.</p><form onSubmit={upload}>
      <label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label>Class<select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>{[1,2,3,4,5,6].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>PDF<input type="file" accept="application/pdf,.pdf" required onChange={(event) => setFile(event.target.files?.[0] || null)} /></label><button>Save PDF</button>
    </form></section>
    <section className="school-panel"><h2>School overview</h2><p>{data.classes.length} classes · {data.students.length} sample students · {data.attempts.length} submitted activities</p><ResultList data={data} attempts={data.attempts} /></section>
    <section className="school-panel"><h2>Teacher lesson plans</h2>{data.lessons.filter((lesson) => lesson.kind !== 'support').length ? data.lessons.filter((lesson) => lesson.kind !== 'support').map((lesson) => <article className="school-result-detail" key={lesson.id}><strong>{lesson.topic}</strong><small>{data.classes.find((item) => item.id === lesson.classId)?.teacher} · {lesson.subject} · {lesson.taughtOn}</small><p>{lesson.notes}</p></article>) : <p>No lesson plans saved yet.</p>}</section>
  </div>;
}

function TeacherWorkspace({ data, update, setData, setMessage }) {
  const teachers = [...new Set(data.classes.map((item) => item.teacher))];
  const [teacher, setTeacher] = useState(teachers[0] || '');
  const teacherClasses = data.classes.filter((item) => item.teacher === teacher);
  const [classId, setClassId] = useState(data.classes[0]?.id || '');
  const classroom = data.classes.find((item) => item.id === classId);
  const [subject, setSubject] = useState('Mathematics');
  const [unitId, setUnitId] = useState('');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('all');
  const [minutes, setMinutes] = useState(15);
  const [questions, setQuestions] = useState(emptyQuestions);
  useEffect(() => {
    if (!teacherClasses.some((item) => item.id === classId)) {
      setClassId(teacherClasses[0]?.id || ''); setUnitId(''); setTopic(''); setNotes(''); setQuestions(emptyQuestions()); setTarget('all');
    }
  }, [teacher, classId, data.classes]);
  const [file, setFile] = useState(null);
  const [referenceId, setReferenceId] = useState('');
  const [page, setPage] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [pdfGenerated, setPdfGenerated] = useState(false);
  const [usePdfQuestions, setUsePdfQuestions] = useState(true);
  const units = STARTER_LESSONS.filter((unit) => unit.grade === classroom?.grade && unit.subject === subject);
  const students = data.students.filter((student) => student.classIds.includes(classId));
  const selectUnit = (value) => {
    setUnitId(value);
    const unit = STARTER_LESSONS.find((item) => item.id === value);
    if (unit) { setTopic(unit.topic); setNotes(`${unit.explanation}\nWorked example: ${unit.example}`); setQuestions(buildStarterQuestions(unit)); setSource('Original starter lesson'); }
    else { setTopic(''); setNotes(''); setQuestions(emptyQuestions()); setSource(''); }
  };
  const readPdfQuestions = async () => {
    const reference = data.materials.find((item) => item.id === referenceId);
    const pdf = file || (reference && await getPdfFile(reference.pdfId));
    if (!pdf) throw new Error('Attach a PDF or choose a shared reference first.');
    const { questionsFromPdf } = await import('../services/pdfPractice');
    return { questions: await questionsFromPdf(pdf, page), source: `${pdf.name} · page ${page}` };
  };
  const generateFromPdf = async () => {
    setGenerating(true);
    try {
      const generated = await readPdfQuestions();
      setQuestions(generated.questions); setSource(generated.source); setPdfGenerated(true);
      setMessage('Questions created from the selected page. You can edit them before assigning.');
    } catch (error) { setMessage(error.message || 'Could not read this PDF page.'); }
    finally { setGenerating(false); }
  };
  const save = async (event) => {
    event.preventDefault();
    try {
      let finalQuestions = questions;
      let finalSource = source;
      if ((file || referenceId) && usePdfQuestions && !pdfGenerated) {
        const generated = await readPdfQuestions();
        finalQuestions = generated.questions; finalSource = generated.source;
      }
      if (!classroom || !topic.trim() || !Number.isInteger(Number(minutes)) || Number(minutes) < 1 || Number(minutes) > 180 || finalQuestions.some((q) => !q.prompt.trim() || (q.type === 'fill_blank' && !String(q.answer).trim()) || (q.type === 'multiple_choice' && q.choices.some((choice) => !choice.trim())))) { setMessage('Complete the topic, time limit and every question and answer before assigning.'); return; }
      let pdfId = null;
      if (file) pdfId = await storePdf(file);
      update((current) => assignLesson(current, { classId, grade: classroom.grade, subject, topic: topic.trim(), notes: notes.trim(), source: finalSource.trim(), pdfId, referenceId, pdfName: file?.name || '', target, minutes: Number(minutes), questions: finalQuestions, taughtOn: dateKey() }), 'Lesson and timed check-up saved and assigned.');
      setFile(null); setTarget('all');
    } catch (error) { setMessage(error.message); }
  };
  const editQuestion = (index, values) => setQuestions((old) => old.map((q, i) => i === index ? { ...q, ...values } : q));
  const classLessons = data.lessons.filter((item) => item.classId === classId);
  const classAttempts = data.attempts.filter((item) => classLessons.some((lesson) => lesson.id === item.lessonId));
  return <div className="school-grid">
    <section className="school-panel"><h2>Record today’s teaching</h2><p>Choose a starter lesson or enter your own topic. Review the check-up before saving it to the class or one student.</p>
      <form onSubmit={save} noValidate>
        <label>Teacher preview<select value={teacher} onChange={(event) => setTeacher(event.target.value)}>{teachers.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Class<select value={classId} onChange={(event) => { setClassId(event.target.value); setUnitId(''); setQuestions(emptyQuestions()); setTopic(''); setNotes(''); setTarget('all'); }} required>{teacherClasses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Subject<select value={subject} onChange={(event) => { setSubject(event.target.value); selectUnit(''); }}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Starter lesson<select value={unitId} onChange={(event) => selectUnit(event.target.value)}><option value="">Custom lesson</option>{units.map((item) => <option key={item.id} value={item.id}>{item.topic}</option>)}</select></label>
        <label>Topic taught<input required value={topic} onChange={(event) => setTopic(event.target.value)} /></label>
        <label>Teaching notes and examples<textarea value={notes} rows="4" onChange={(event) => setNotes(event.target.value)} /></label>
        <label>Source lesson or PDF page<input value={source} onChange={(event) => setSource(event.target.value)} placeholder="e.g. School maths PDF, page 12" /></label>
        {data.materials.some((item) => item.grade === classroom?.grade && item.subject === subject) && <label>Shared school PDF reference<select value={referenceId} onChange={(event) => { setReferenceId(event.target.value); setPdfGenerated(false); const material = data.materials.find((item) => item.id === event.target.value); if (material) setSource(`${material.title} · ${material.fileName}`); }}><option value="">Choose a reference</option>{data.materials.filter((item) => item.grade === classroom?.grade && item.subject === subject).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
        <label>Optional class PDF<input type="file" accept="application/pdf,.pdf" onChange={(event) => { setFile(event.target.files?.[0] || null); setPdfGenerated(false); }} /></label>
        {(file || referenceId) && <><label>PDF page to use<input type="number" min="1" value={page} onChange={(event) => { setPage(event.target.value); setPdfGenerated(false); }} /></label><label className="school-option"><input type="checkbox" checked={usePdfQuestions} onChange={(event) => setUsePdfQuestions(event.target.checked)} /> Create questions from this page when saving</label><button type="button" disabled={generating} onClick={generateFromPdf}>{generating ? 'Reading page…' : 'Preview questions from this page'}</button></>}
        <label>Assign to<select value={target} onChange={(event) => setTarget(event.target.value)}><option value="all">Whole class</option>{students.map((student) => <option key={student.id} value={student.id}>{student.alias}</option>)}</select></label>
        <label>Time limit (minutes)<input type="number" min="1" max="180" required value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>
        <h3>Mixed questions</h3><p className="school-hint">Starter lessons supply questions. You can also create questions from a readable PDF page or edit them yourself. Scanned pages may need manual entry.</p>
        {questions.map((q, index) => <QuestionEditor key={index} question={q} index={index} onChange={(values) => editQuestion(index, values)} onRemove={questions.length > 1 ? () => setQuestions((old) => old.filter((_, i) => i !== index)) : null} />)}
        <button type="button" onClick={() => setQuestions((old) => [...old, { type: 'fill_blank', prompt: '', choices: [], answer: '' }])}>Add a question</button>
        <button>Save lesson and assign check-up</button>
      </form>
    </section>
    <section className="school-panel"><h2>Daily class view</h2><p>Results appear here after a sample student submits. Release results to the class when ready.</p>
      <ResultList data={data} attempts={classAttempts} />
      {data.notes.filter((note) => students.some((student) => student.id === note.studentId)).map((note) => <article className="school-result-detail" key={note.id}><strong>{data.students.find((student) => student.id === note.studentId)?.alias} · {note.observation}</strong><p>{note.note}</p></article>)}
      <h3>Lessons and release</h3>{classLessons.length ? classLessons.map((lesson) => <article className="school-row" key={lesson.id}><div><strong>{lesson.topic}</strong><small>{lesson.subject} · {lesson.status}</small></div>{lesson.status === 'assigned' && <button onClick={() => update((current) => releaseLesson(current, lesson.id), 'Results released to students and parents.')}>Release</button>}</article>) : <p>No lessons recorded for this class yet.</p>}
      <h3>Support suggestions</h3><SupportSuggestions data={data} attempts={classAttempts} />
    </section>
  </div>;
}

function QuestionEditor({ question, index, onChange, onRemove }) {
  return <fieldset className="school-question-editor"><legend>{index + 1}. {question.type.replaceAll('_', ' ')}</legend>
    {question.sourceReference && <small>Source: {question.sourceReference}</small>}
    <label>Question type<select value={question.type} onChange={(event) => { const type = event.target.value; onChange({ type, choices: type === 'multiple_choice' ? ['', '', ''] : type === 'true_false' ? ['True', 'False'] : [], answer: type === 'multiple_choice' ? 0 : type === 'true_false' ? true : '' }); }}><option value="multiple_choice">Multiple choice</option><option value="true_false">True or false</option><option value="fill_blank">Fill in the blank</option></select></label>
    <label>Question<textarea required rows="2" value={question.prompt} onChange={(event) => onChange({ prompt: event.target.value })} /></label>
    {question.type === 'multiple_choice' && <>{question.choices.map((choice, i) => <label key={i}>Choice {String.fromCharCode(65 + i)}<input value={choice} required onChange={(event) => onChange({ choices: question.choices.map((old, j) => j === i ? event.target.value : old) })} /></label>)}
      <label>Correct choice<select value={question.answer} onChange={(event) => onChange({ answer: Number(event.target.value) })}>{question.choices.map((_, i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>)}</select></label></>}
    {question.type === 'true_false' && <label>Correct answer<select value={String(question.answer)} onChange={(event) => onChange({ answer: event.target.value === 'true' })}><option value="true">True</option><option value="false">False</option></select></label>}
    {question.type === 'fill_blank' && <label>Expected answer<input required value={question.answer} onChange={(event) => onChange({ answer: event.target.value })} /></label>}
    <label>Feedback after release<input value={question.explanation || ''} onChange={(event) => onChange({ explanation: event.target.value })} placeholder="Explain the answer" /></label>
    {onRemove && <button type="button" onClick={onRemove}>Remove question</button>}
  </fieldset>;
}

function ResultList({ data, attempts }) {
  if (!attempts.length) return <p>No submitted activities yet.</p>;
  return <div className="school-list">{[...attempts].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).map((attempt) => {
    const lesson = data.lessons.find((item) => item.id === attempt.lessonId);
    const student = data.students.find((item) => item.id === attempt.studentId);
    return <article className="school-row" key={attempt.id}><div><strong>{student?.alias} · {lesson?.topic}</strong><small>{lesson?.subject} · {displayDate(attempt.submittedAt)} · {Math.round(attempt.durationSeconds / 60)} min</small></div><span className="school-score">{percent(attempt)}%</span></article>;
  })}</div>;
}

function SupportSuggestions({ data, attempts }) {
  const needs = attempts.filter((item) => percent(item) < 70 || data.notes.some((note) => note.studentId === item.studentId && note.observation === 'Needed help'));
  if (!needs.length) return <p>Suggestions appear when a sample result shows a skill to revisit.</p>;
  return <div className="school-list">{needs.map((attempt) => {
    const lesson = data.lessons.find((item) => item.id === attempt.lessonId);
    const student = data.students.find((item) => item.id === attempt.studentId);
    const note = [...data.notes].reverse().find((item) => item.studentId === attempt.studentId);
    return <article className="school-suggestion" key={attempt.id}><strong>{student?.alias}: {lesson?.topic}</strong><p>Try a guided example, then give a fresh check on this skill while continuing the regular class lesson.</p>{note && <small>Parent observation: {note.observation} · {note.note}</small>}</article>;
  })}</div>;
}

function StudentWorkspace({ data, update }) {
  const [studentId, setStudentId] = useState(data.students[0]?.id || '');
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState({});
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [alias, setAlias] = useState('');
  const sent = useRef(false);
  const student = data.students.find((item) => item.id === studentId);
  const lessons = data.lessons.filter((item) => student?.classIds.includes(item.classId) && (item.target === 'all' || item.target === studentId));
  const current = active ? data.lessons.find((item) => item.id === active.lessonId) : null;
  const secondsLeft = active && current ? Math.max(0, Math.ceil((active.startedAt + current.minutes * 60000 - now) / 1000)) : 0;
  useEffect(() => { if (!active) return undefined; const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [active]);
  const finish = () => {
    if (!active || sent.current) return;
    sent.current = true;
    const next = update((old) => submitAttempt(old, active.id, answers), 'Your answers were saved. Your teacher will release feedback when ready.');
    if (next) { setActive(null); setAnswers({}); setMessage('Submitted. Wait for your teacher to release the result.'); }
    else sent.current = false;
  };
  useEffect(() => { if (active && secondsLeft === 0) finish(); }, [secondsLeft, active]);
  const begin = (lessonId) => {
    const next = update((old) => startAttempt(old, lessonId, studentId));
    if (next) { sent.current = false; setActive(next.session); setNow(Date.now()); setAnswers({}); setMessage(''); }
  };
  const join = (event) => {
    event.preventDefault();
    const next = update((old) => joinClass(old, joinCode, alias), 'Sample student joined the class.');
    if (next) { setStudentId(next.student.id); setJoinCode(''); setAlias(''); }
  };
  return <div className="school-grid"><section className="school-panel"><h2>Student preview</h2>
    <details><summary>Join a class with a code</summary><form onSubmit={join}>
      <label>Fictional student name<input required value={alias} onChange={(event) => setAlias(event.target.value)} /></label>
      <label>Class code<input required value={joinCode} onChange={(event) => setJoinCode(event.target.value)} /></label><button>Join class</button>
    </form></details>
    <label>Sample student<select disabled={Boolean(active)} value={studentId} onChange={(event) => { setStudentId(event.target.value); setMessage(''); }}>{data.students.map((item) => <option key={item.id} value={item.id}>{item.alias}</option>)}</select></label>
    {student && <p>Parent link code: <code>{student.parentCode}</code></p>}
    <p className="school-message">{message}</p>
    {!lessons.length && <p>No check-ups assigned yet.</p>}
    {lessons.map((lesson) => {
      const attempt = data.attempts.find((item) => item.lessonId === lesson.id && item.studentId === studentId);
      return <article className="school-row" key={lesson.id}><div><strong>{lesson.topic}</strong><small>{lesson.subject} · {lesson.minutes} minutes{lesson.kind === 'support' ? ' · Guided practice' : ''}</small><details><summary>Read lesson notes</summary><p>{lesson.notes || 'Your teacher has not added notes yet.'}</p>{lesson.source && <small>Source: {lesson.source}</small>}{(lesson.pdfId || lesson.referenceId) && <button type="button" onClick={() => { const ref = data.materials.find((item) => item.id === lesson.referenceId); openPdf(lesson.pdfId || ref?.pdfId).catch((error) => setMessage(error.message)); }}>Open PDF</button>}</details>{attempt && lesson.status === 'released' && <><small>Result: {percent(attempt)}% · {attempt.correct.filter(Boolean).length}/{attempt.total} correct</small><details><summary>Review feedback</summary>{lesson.questions.map((q, index) => <p key={index}>{q.prompt} — {attempt.correct[index] ? 'Correct' : 'Revisit this answer'}. Correct answer: {q.type === 'multiple_choice' ? q.choices[q.answer] : String(q.answer)}. {q.explanation}</p>)}</details></>}{attempt && lesson.status !== 'released' && <small>Submitted · awaiting teacher release</small>}</div>
        {!attempt && lesson.status === 'assigned' && <button disabled={Boolean(active)} onClick={() => begin(lesson.id)}>Start</button>}</article>;
    })}
  </section>
  {current && <section className="school-panel"><h2>{current.topic}</h2>{current.kind === 'support' && <div className="school-suggestion"><strong>Guided example</strong><p>{current.notes}</p></div>}<p><strong>Time left: {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</strong></p>
    {current.questions.map((question, index) => <fieldset className="school-question-editor" key={index}><legend>{index + 1}. {question.prompt}</legend>
      {question.type === 'multiple_choice' && question.choices.map((choice, i) => <label className="school-option" key={i}><input type="radio" name={`answer-${index}`} checked={answers[index] === i} onChange={() => setAnswers((old) => ({ ...old, [index]: i }))} />{choice}</label>)}
      {question.type === 'true_false' && [true, false].map((choice) => <label className="school-option" key={String(choice)}><input type="radio" name={`answer-${index}`} checked={answers[index] === choice} onChange={() => setAnswers((old) => ({ ...old, [index]: choice }))} />{choice ? 'True' : 'False'}</label>)}
      {question.type === 'fill_blank' && <label>Your answer<input value={answers[index] || ''} onChange={(event) => setAnswers((old) => ({ ...old, [index]: event.target.value }))} /></label>}
    </fieldset>)}<button onClick={finish}>Submit answers</button>
  </section>}</div>;
}

function ParentWorkspace({ data, update }) {
  const [code, setCode] = useState('');
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [observation, setObservation] = useState('Needed help');
  const [noteTopic, setNoteTopic] = useState('');
  const student = data.students.find((item) => item.id === studentId);
  const attempts = useMemo(() => data.attempts.filter((item) => item.studentId === studentId && data.lessons.find((lesson) => lesson.id === item.lessonId)?.status === 'released').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)), [data, studentId]);
  const link = (event) => { event.preventDefault(); const found = data.students.find((item) => item.parentCode === code.trim().toUpperCase()); if (!found) { setError('No matching code on this device.'); return; } setStudentId(found.id); setError(''); };
  const today = attempts.filter((item) => item.submittedAt.slice(0, 10) === dateKey());
  const totalMinutes = Math.round(today.reduce((sum, item) => sum + item.durationSeconds, 0) / 60);
  const prior = new Map();
  const rows = attempts.map((attempt) => {
    const lesson = data.lessons.find((item) => item.id === attempt.lessonId);
    const key = `${lesson.subject}:${lesson.topic}`;
    const previous = prior.get(key);
    if (lesson.kind !== 'support') prior.set(key, percent(attempt));
    return { ...attempt, lesson, change: previous === undefined ? null : percent(attempt) - previous };
  });
  return <div className="school-grid"><section className="school-panel"><h2>Link a child</h2><form onSubmit={link}><label>Parent link code<input required value={code} onChange={(event) => setCode(event.target.value)} /></label><button>View child</button></form>{error && <p role="alert">{error}</p>}
    {student && <><h3>Share a home note</h3><form onSubmit={(event) => { event.preventDefault(); update((old) => addNote(old, student.id, note, observation, noteTopic), 'Note saved for the teacher preview.'); setNote(''); }}>
      <label>Observation<select value={observation} onChange={(event) => setObservation(event.target.value)}><option>Needed help</option><option>Worked independently</option><option>Enjoyed the activity</option></select></label>
      <label>Topic<input value={noteTopic} onChange={(event) => setNoteTopic(event.target.value)} placeholder="e.g. Adding small groups" /></label>
      <label>Note<textarea required value={note} onChange={(event) => setNote(event.target.value)} /></label><button>Save note</button></form></>}
  </section>
  {student && <section className="school-panel"><h2>{student.alias}’s learning journey</h2><p><strong>{totalMinutes} minutes</strong> in released activities today · {today.length} activities</p>
    <h3>Today in order</h3>{today.length ? rows.filter((item) => item.submittedAt.slice(0, 10) === dateKey()).map((item) => <ParentResult key={item.id} item={item} data={data} />) : <p>No released activities today.</p>}
    <h3>Learning history and areas to revisit</h3>{rows.length ? [...rows].reverse().map((item) => <ParentResult key={item.id} item={item} data={data} />) : <p>Your teacher’s released results will appear here.</p>}
    <h3>Home observations</h3>{data.notes.filter((item) => item.studentId === student.id).map((item) => <article className="school-result-detail" key={item.id}><strong>{item.observation}</strong><p>{item.note}</p><small>{displayDate(item.createdAt)}</small></article>)}
  </section>}</div>;
}

function ParentResult({ item, data }) {
  const classmates = data.attempts.filter((attempt) => attempt.lessonId === item.lessonId);
  const average = classmates.length >= 3 ? Math.round(classmates.reduce((sum, attempt) => sum + percent(attempt), 0) / classmates.length) : null;
  return <article className="school-result-detail"><strong>{item.lesson.topic} · {percent(item)}%</strong><small>{item.lesson.subject} · {displayDate(item.submittedAt)} · {Math.round(item.durationSeconds / 60)} min</small>
    <p>{item.lesson.kind === 'support' ? 'Guided practice using earlier questions.' : item.change === null ? 'First result for this topic.' : item.change > 0 ? `Improved by ${item.change} points.` : item.change < 0 ? `Lower by ${Math.abs(item.change)} points.` : 'Same score as the previous result.'}</p>
    <p>Class average: {average === null ? 'not shown yet' : `${average}%`}</p>
    {percent(item) < 70 && <p className="school-hint">Suggested next step: revisit the worked example and practise this topic with guidance.</p>}
  </article>;
}

function MaterialsWorkspace({ data, setMessage }) {
  const [grade, setGrade] = useState(1);
  const [subject, setSubject] = useState('Mathematics');
  const units = STARTER_LESSONS.filter((item) => item.grade === grade && item.subject === subject);
  const files = data.materials.filter((item) => item.grade === grade && item.subject === subject);
  return <section className="school-panel"><h2>Starter learning materials</h2><p>Original lessons with explanations, examples and mixed questions for Classes 1–6. They are not official CBSE textbooks.</p>
    <div className="school-filters"><label>Class<select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>{[1,2,3,4,5,6].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    {units.length ? units.map((unit) => <article className="school-result-detail" key={unit.id}><h3>{unit.topic}</h3><p>{unit.explanation}</p><p><strong>Worked example:</strong> {unit.example}</p>
      <details><summary>Check-up questions and answers</summary>{starterQuestions(unit).map((q, index) => <p key={index}>{index + 1}. {q.prompt} <strong>Answer: {q.type === 'multiple_choice' ? q.choices[q.answer] : String(q.answer)}</strong></p>)}</details></article>) : <p>No starter lesson for this combination. Choose a different subject or add a custom lesson.</p>}
    <h3>School PDFs</h3>{files.length ? files.map((file) => <button className="school-file-button" key={file.id} onClick={() => openPdf(file.pdfId).catch((error) => setMessage(error.message))}>{file.title}</button>) : <p>No PDFs saved for this selection.</p>}
  </section>;
}
