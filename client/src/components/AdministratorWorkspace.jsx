import React, { useState } from 'react';
import LearningInsights from './LearningInsights';
import { academicTopics, SCHOOL_GRADES, SCHOOL_SUBJECTS } from '../services/academicLibrary';
import {
  addClass, addMaterial, addTeacher, assignClassTeacher, enrollStudent, openPdf, promoteStudent,
  saveAcademicPlan, storePdf, teacherNames, topicEnabled
} from '../services/schoolWorkspaceStore';

const sections = [
  ['overview', 'School overview', 'Classes, students and recent learning'],
  ['teachers', 'Teachers', 'Add teachers and review their classes'],
  ['students', 'Students', 'Enroll students and view learning'],
  ['classes', 'Classes', 'Create classes and assign teachers'],
  ['academics', 'Academics', 'Choose topics and upload materials'],
  ['reports', 'Learning reports', 'Review class and student progress'],
];

export default function AdministratorWorkspace({ data, update, setMessage, renderTeacher }) {
  const [section, setSection] = useState('overview');
  const [reportClass, setReportClass] = useState(data.classes[0]?.id || '');
  const [teacherClass, setTeacherClass] = useState('');
  if (teacherClass) return <div className="teacher-workspace">
    <button type="button" className="school-back-button" onClick={() => setTeacherClass('')}>Back to administrator</button>
    <p>Administrator view of the selected teacher workspace.</p>
    {renderTeacher(teacherClass)}
  </div>;
  return <div className="teacher-workspace admin-workspace">
    <nav className="teacher-nav" aria-label="Administrator tools">
      {sections.map(([id, title, description]) => <button key={id} type="button" aria-current={section === id ? 'page' : undefined}
        onClick={() => { setSection(id); setMessage(''); }}><strong>{title}</strong><small>{description}</small></button>)}
    </nav>
    <div className="teacher-section" hidden={section !== 'overview'}>
      <section className="school-panel"><h2>School overview</h2>
        <div className="insight-metrics"><span><b>{teacherNames(data).length}</b> teachers</span><span><b>{data.students.length}</b> students</span><span><b>{data.classes.length}</b> classes</span><span><b>{data.attempts.length}</b> activities completed</span></div>
        <h3>Recent teaching</h3><LessonList data={data} lessons={data.lessons.filter((item) => !item.kind).slice(-8).reverse()} />
      </section>
    </div>
    <div className="teacher-section" hidden={section !== 'teachers'}><Teachers data={data} update={update} onOpenClass={setTeacherClass} /></div>
    <div className="teacher-section" hidden={section !== 'students'}><Students data={data} update={update} /></div>
    <div className="teacher-section" hidden={section !== 'classes'}><Classes data={data} update={update} /></div>
    <div className="teacher-section" hidden={section !== 'academics'}><Academics data={data} update={update} setMessage={setMessage} /></div>
    <div className="teacher-section" hidden={section !== 'reports'}><section className="school-panel">
      <label>Class<select value={reportClass} onChange={(event) => setReportClass(event.target.value)}>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    </section><LearningInsights key={reportClass} data={data} classId={reportClass} /></div>
  </div>;
}

function LessonList({ data, lessons }) {
  if (!lessons.length) return <p>No lesson plans recorded.</p>;
  return lessons.map((lesson) => <article className="school-result-detail" key={lesson.id}><strong>{lesson.topic}</strong>
    <small>{lesson.subject} · {data.classes.find((item) => item.id === lesson.classId)?.name} · {lesson.status}</small>
    {lesson.notes && <p>{lesson.notes}</p>}</article>);
}

function Teachers({ data, update, onOpenClass }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('General');
  const [selected, setSelected] = useState('');
  const names = teacherNames(data);
  const teacher = names.includes(selected) ? selected : names[0];
  return <>
    <section className="school-panel"><h2>Add a teacher</h2>
      <form onSubmit={(event) => { event.preventDefault(); const result = update((old) => addTeacher(old, name, subject), 'Teacher added to the school roster.'); if (result) { setSelected(result.teacher.name); setName(''); } }}>
        <label>Teacher name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}><option>General</option>{SCHOOL_SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <button>Add teacher</button>
      </form>
    </section>
    <section className="school-panel"><h2>Teacher workspace overview</h2>
      <label>Teacher<select value={teacher || ''} onChange={(event) => setSelected(event.target.value)}>{names.map((item) => <option key={item}>{item}</option>)}</select></label>
      <p>{(data.teachers || []).find((item) => item.name === teacher)?.subject || 'General'} teaching</p>
      <h3>Assigned classes</h3>{data.classes.filter((item) => item.teacher === teacher).length ? data.classes.filter((item) => item.teacher === teacher).map((item) => <p key={item.id}>{item.name} · Class {item.grade}</p>) : <p>No classes assigned yet. Assign one in Classes.</p>}
      <h3>Lesson plans</h3><LessonList data={data} lessons={data.lessons.filter((item) => !item.kind && data.classes.some((room) => room.id === item.classId && room.teacher === teacher))} />
    </section>
  </>;
}

function Students({ data, update }) {
  const [name, setName] = useState('');
  const [classId, setClassId] = useState('');
  const [selected, setSelected] = useState('');
  const student = data.students.find((item) => item.id === selected) || data.students[0];
  return <>
    <section className="school-panel"><h2>Enroll a student</h2>
      <form onSubmit={(event) => { event.preventDefault(); const result = update((old) => enrollStudent(old, classId, name), 'Student enrolled.'); if (result) { setSelected(result.student.id); setName(''); } }}>
        <label>Student name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Class<select required value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Choose class</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <button>Enroll student</button>
      </form>
    </section>
    <section className="school-panel"><h2>Student learning overview</h2>
      <label>Student<select value={student?.id || ''} onChange={(event) => setSelected(event.target.value)}>{data.students.map((item) => <option key={item.id} value={item.id}>{item.alias}</option>)}</select></label>
      {student && <><h3>Class history</h3>{student.classIds.map((id) => <p key={id}>{data.classes.find((item) => item.id === id)?.name}</p>)}
        <h3>Learning activity</h3>{data.attempts.filter((item) => item.studentId === student.id).length ? data.attempts.filter((item) => item.studentId === student.id).map((attempt) => {
          const lesson = data.lessons.find((item) => item.id === attempt.lessonId);
          return <article className="school-result-detail" key={attempt.id}><strong>{lesson?.subject} · {lesson?.topic}</strong><small>{attempt.score}/{attempt.total} correct</small></article>;
        }) : <p>No completed activities yet.</p>}
      </>}
      {student?.classIds.length > 0 && <LearningInsights key={student.id + ':' + student.classIds.at(-1)} data={data} classId={student.classIds.at(-1)} initialStudentId={student.id} />}
      {student && <form onSubmit={(event) => { event.preventDefault(); update((old) => promoteStudent(old, student.id, classId), 'Class history updated.'); }}>
        <label>Move to class<select required value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Choose class</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <button>Save class change</button>
      </form>}
    </section>
  </>;
}

function Classes({ data, update }) {
  const names = teacherNames(data);
  const [selected, setSelected] = useState(data.classes[0]?.id || '');
  const classroom = data.classes.find((item) => item.id === selected);
  return <>
    <section className="school-panel"><h2>Create a class</h2><form onSubmit={(event) => {
      event.preventDefault(); const form = new FormData(event.currentTarget);
      const result = update((old) => addClass(old, { name: form.get('name'), grade: form.get('grade'), teacher: form.get('teacher'), academicYear: form.get('year') }), 'Class created.');
      if (result) { setSelected(result.classroom.id); event.currentTarget.reset(); }
    }}>
      <label>Class name<input required name="name" placeholder="Class 3 B" /></label>
      <label>Grade<select name="grade">{SCHOOL_GRADES.map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Teacher<select name="teacher" required>{names.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Academic year<input required name="year" placeholder="2026-27" /></label><button>Create class</button>
    </form></section>
    <section className="school-panel"><h2>Manage classes</h2>
      <label>Class<select value={selected} onChange={(event) => setSelected(event.target.value)}>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.year}</option>)}</select></label>
      {classroom && <><label>Assigned teacher<select value={classroom.teacher} onChange={(event) => update((old) => assignClassTeacher(old, classroom.id, event.target.value), 'Class teacher updated.')}>{names.map((item) => <option key={item}>{item}</option>)}</select></label>
        <p>Class code <code>{classroom.code}</code></p><h3>Students</h3>
        {data.students.filter((item) => item.classIds.includes(classroom.id)).map((item) => <p key={item.id}>{item.alias}</p>)}
      </>}
    </section>
  </>;
}

function Academics({ data, update, setMessage }) {
  const [grade, setGrade] = useState(1);
  const [subject, setSubject] = useState('Mathematics');
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const upload = async (event) => {
    event.preventDefault();
    try {
      if (!file) throw new Error('Choose a PDF first.');
      const pdfId = await storePdf(file);
      const result = update((old) => addMaterial(old, { title: title.trim(), grade, subject, pdfId, fileName: file.name, owner: 'School' }), 'School PDF saved.');
      if (result) { setFile(null); setTitle(''); }
    } catch (error) { setMessage(error.message); }
  };
  return <>
    <section className="school-panel"><h2>Academic programme</h2>
      <div className="school-filters"><label>Class<select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>{SCHOOL_GRADES.map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{SCHOOL_SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label></div>
      <PlanEditor key={grade + ':' + subject} data={data} grade={grade} subject={subject} update={update} />
    </section>
    <section className="school-panel"><h2>School materials</h2><p>Upload a PDF for the selected class and subject.</p>
      <form onSubmit={upload}><label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>PDF<input type="file" accept="application/pdf,.pdf" required onChange={(event) => setFile(event.target.files?.[0] || null)} /></label><button>Save PDF</button></form>
      {data.materials.filter((item) => item.grade === grade && item.subject === subject).map((item) => <p key={item.id}><button type="button" onClick={() => openPdf(item.pdfId).catch((error) => setMessage(error.message))}>{item.title}</button></p>)}
    </section>
  </>;
}

function PlanEditor({ data, grade, subject, update }) {
  const topics = academicTopics(grade, subject);
  const [selected, setSelected] = useState(() => topics.filter((topic) => topicEnabled(data, grade, subject, topic)));
  return <form onSubmit={(event) => { event.preventDefault(); update((old) => saveAcademicPlan(old, grade, subject, selected), 'Academic topic selection saved.'); }}>
    <p>Select the built-in topics available to teachers and students for this class and subject.</p>
    {!topics.length && <p>No built-in topics for this combination yet.</p>}
    {topics.map((topic) => <label className="school-option" key={topic}><input type="checkbox" checked={selected.includes(topic)}
      onChange={(event) => setSelected((old) => event.target.checked ? [...old, topic] : old.filter((item) => item !== topic))} />{topic}</label>)}
    <button disabled={!topics.length}>Save academic plan</button>
  </form>;
}
