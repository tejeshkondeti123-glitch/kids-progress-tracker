import { STARTER_LESSONS, starterQuestions } from './starterLessonContent.js';

export const STORAGE_KEY = 'learning-school-workspace-demo-v1';
const id = () => crypto.randomUUID();
const code = () => crypto.randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
const today = () => new Date().toISOString().slice(0, 10);
const year = () => { const d = new Date(); const start = d.getMonth() < 3 ? d.getFullYear() - 1 : d.getFullYear(); return `${start}-${String(start + 1).slice(-2)}`; };

function initialData() {
  const classroom = { id: id(), name: 'Class 1 A', grade: 1, year: year(), code: code(), teacher: 'Teacher A' };
  const students = ['Student A', 'Student B', 'Student C'].map((alias) => ({ id: id(), alias, classIds: [classroom.id] }));
  return { classes: [classroom], students, lessons: [], attempts: [], sessions: [], notes: [], materials: [] };
}

export function loadWorkspace() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* A fresh workspace is available if browser storage is unavailable. */ }
  const data = initialData();
  try { saveWorkspace(data); } catch { /* The workspace can still be used for this session. */ }
  return data;
}

export function saveWorkspace(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addClass(data, { name, grade, teacher, academicYear }) {
  const classroom = { id: id(), name: name.trim(), grade: Number(grade), teacher: teacher.trim(), year: academicYear.trim(), code: code() };
  return { data: { ...data, classes: [...data.classes, classroom] }, classroom };
}

export function joinClass(data, classCode, alias, studentId = '') {
  const classroom = data.classes.find((item) => item.code === classCode.trim().toUpperCase());
  if (!classroom) throw new Error('Class code not found in this browser.');
  if (studentId) {
    const existing = data.students.find((student) => student.id === studentId);
    if (!existing) throw new Error('Choose an existing student.');
    const student = { ...existing, classIds: [...existing.classIds.filter((value) => value !== classroom.id), classroom.id] };
    return { data: { ...data, students: data.students.map((item) => item.id === studentId ? student : item) }, student };
  }
  if (!alias?.trim()) throw new Error('Enter a sample student name.');
  const student = { id: id(), alias: alias.trim(), classIds: [classroom.id] };
  return { data: { ...data, students: [...data.students, student] }, student };
}

export function enrollStudent(data, classId, alias) {
  if (!data.classes.some((item) => item.id === classId) || !alias.trim()) throw new Error('Choose a class and enter a sample student name.');
  const student = { id: id(), alias: alias.trim(), classIds: [classId] };
  return { data: { ...data, students: [...data.students, student] }, student };
}

export function studentClassLessons(data, studentId, classId) {
  const student = data.students.find((item) => item.id === studentId);
  if (!student?.classIds.includes(classId)) return [];
  return data.lessons.filter((lesson) => lesson.classId === classId && (lesson.target === 'all' || lesson.target === studentId));
}

export function promoteStudent(data, studentId, classId) {
  if (!data.classes.some((item) => item.id === classId) || !data.students.some((item) => item.id === studentId)) throw new Error('Choose a student and class.');
  return { ...data, students: data.students.map((student) => student.id === studentId ? { ...student, classIds: [...student.classIds.filter((value) => value !== classId), classId] } : student) };
}

export function assignLesson(data, lesson) {
  const created = { ...lesson, id: id(), createdAt: new Date().toISOString(), taughtOn: lesson.taughtOn || today(), status: 'assigned' };
  return { data: { ...data, lessons: [...data.lessons, created] }, lesson: created };
}

export function startAttempt(data, lessonId, studentId) {
  const existing = data.sessions.find((session) => session.lessonId === lessonId && session.studentId === studentId);
  if (existing) return { data, session: existing };
  const session = { id: id(), lessonId, studentId, startedAt: Date.now() };
  return { data: { ...data, sessions: [...data.sessions, session] }, session };
}

export function submitAttempt(data, sessionId, answers) {
  const session = data.sessions.find((item) => item.id === sessionId);
  if (!session) throw new Error('Start the check-up first.');
  if (data.attempts.some((item) => item.sessionId === sessionId)) return data;
  const lesson = data.lessons.find((item) => item.id === session.lessonId);
  const correct = lesson.questions.map((question, index) => {
    const answer = answers[index];
    if (question.type === 'matching' || question.type === 'sequence') {
      return Array.isArray(answer) && answer.length === question.answer.length && question.answer.every((value, i) => answer[i] === value);
    }
    if (question.type === 'fill_blank') return String(answer ?? '').trim().toLocaleLowerCase() === String(question.answer).trim().toLocaleLowerCase();
    return answer === question.answer;
  });
  const durationSeconds = Math.min(lesson.minutes * 60, Math.max(0, Math.round((Date.now() - session.startedAt) / 1000)));
  const attempt = { id: id(), sessionId, lessonId: lesson.id, studentId: session.studentId, answers, correct, score: correct.filter(Boolean).length, total: correct.length, durationSeconds, submittedAt: new Date().toISOString() };
  const needsSupport = attempt.total > 0 && attempt.score / attempt.total < 0.7 && lesson.kind !== 'support';
  const followUp = needsSupport ? {
    ...lesson, id: id(), kind: 'support', target: session.studentId, status: 'assigned',
    minutes: Math.max(5, Math.min(lesson.minutes, 10)), createdAt: new Date().toISOString(),
    questions: lesson.questions.filter((_, index) => !correct[index]).map((question) => ({ ...question, choices: [...question.choices] })),
  } : null;
  return { ...data, attempts: [...data.attempts, attempt], lessons: followUp ? [...data.lessons, followUp] : data.lessons };
}

export function releaseLesson(data, lessonId) {
  return { ...data, lessons: data.lessons.map((lesson) => lesson.id === lessonId ? { ...lesson, status: 'released', releasedAt: new Date().toISOString() } : lesson) };
}

export function addNote(data, studentId, note, observation, topic = '') {
  return { ...data, notes: [...data.notes, { id: id(), studentId, note: note.trim(), observation, topic, createdAt: new Date().toISOString() }] };
}

export function addMaterial(data, material) {
  const created = { ...material, id: id(), createdAt: new Date().toISOString() };
  return { data: { ...data, materials: [...data.materials, created] }, material: created };
}

export function starterFor(grade, subject) {
  return STARTER_LESSONS.find((unit) => unit.grade === Number(grade) && unit.subject === subject) || null;
}

export function buildStarterQuestions(unit) {
  return starterQuestions(unit).map((question) => ({ ...question, choices: [...question.choices] }));
}

function openFiles() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('learning-school-workspace-files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('pdfs');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function storePdf(file) {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) throw new Error('Choose a PDF file.');
  const db = await openFiles();
  const key = id();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction('pdfs', 'readwrite');
    transaction.objectStore('pdfs').put(file, key);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
  return key;
}

export async function getPdfFile(key) {
  const db = await openFiles();
  const file = await new Promise((resolve, reject) => {
    const request = db.transaction('pdfs').objectStore('pdfs').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  db.close();
  if (!file) throw new Error('This PDF is no longer on this device.');
  return file;
}

export async function openPdf(key) {
  const file = await getPdfFile(key);
  const url = URL.createObjectURL(file);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function saveFamilyContact(data, studentId, contact) {
  if (!data.students.some((student) => student.id === studentId)) throw new Error('Choose a student first.');
  const contacts = data.familyContacts || [];
  return { ...data, familyContacts: [...contacts.filter((item) => item.studentId !== studentId), { studentId, ...contact }] };
}

export function teacherNames(data) {
  return [...new Set([...data.classes.map((item) => item.teacher), ...(data.teachers || []).map((item) => item.name)].filter(Boolean))];
}

export function addTeacher(data, name, subject) {
  const label = name.trim();
  if (!label) throw new Error('Enter a teacher name.');
  if (teacherNames(data).some((item) => item.toLocaleLowerCase() === label.toLocaleLowerCase())) throw new Error('This teacher is already listed.');
  const teacher = { id: id(), name: label, subject: subject.trim() };
  return { data: { ...data, teachers: [...(data.teachers || []), teacher] }, teacher };
}

export function assignClassTeacher(data, classId, teacher) {
  if (!data.classes.some((item) => item.id === classId) || !teacherNames(data).includes(teacher)) throw new Error('Choose a class and teacher.');
  return { ...data, classes: data.classes.map((item) => item.id === classId ? { ...item, teacher } : item) };
}

export function topicEnabled(data, grade, subject, topic) {
  const plan = (data.academicPlans || []).find((item) => item.grade === Number(grade) && item.subject === subject);
  return !plan || plan.topics.includes(topic);
}

export function saveAcademicPlan(data, grade, subject, topics) {
  const plan = { grade: Number(grade), subject, topics: [...new Set(topics)], updatedAt: new Date().toISOString() };
  return { ...data, academicPlans: [...(data.academicPlans || []).filter((item) => item.grade !== plan.grade || item.subject !== subject), plan] };
}

export function saveWorkspaceProfile(data, accountId, role, details) {
  if (!accountId || !details.name.trim()) throw new Error('Enter your name to continue.');
  const profiles = data.accountProfiles || [];
  const previous = profiles.find((item) => item.accountId === accountId && item.role === role);
  const list = (value) => [...new Set(String(value || '').split(/[,\n]/).map((item) => item.trim()).filter(Boolean))].slice(0, 12);
  const profile = {
    accountId, role, name: details.name.trim(),
    interests: list(details.interests), hobbies: list(details.hobbies), favourites: list(details.favourites),
    studentId: previous?.studentId || ''
  };
  let next = data;
  if (role === 'Student') {
    let studentId = profile.studentId;
    if (!studentId && details.classCode?.trim()) {
      const classroom = data.classes.find((item) => item.code === details.classCode.trim().toUpperCase());
      if (!classroom) throw new Error('Class code not found in this browser.');
      const matches = data.students.filter((item) => item.classIds.includes(classroom.id) && item.alias.toLocaleLowerCase() === profile.name.toLocaleLowerCase());
      if (matches.length > 1) throw new Error('More than one student has this name. Ask the administrator to distinguish the roster names.');
      if (matches.length) studentId = matches[0].id;
      else {
        const enrolled = enrollStudent(next, classroom.id, profile.name);
        next = enrolled.data; studentId = enrolled.student.id;
      }
    }
    if (!studentId) {
      const student = { id: id(), alias: profile.name, classIds: [] };
      next = { ...next, students: [...next.students, student] }; studentId = student.id;
    }
    profile.studentId = studentId;
    next = { ...next, students: next.students.map((student) => student.id === studentId ? {
      ...student, alias: profile.name,
      profile: { interests: profile.interests, hobbies: profile.hobbies, favourites: profile.favourites }
    } : student) };
  }
  return { data: { ...next, accountProfiles: [...profiles.filter((item) => !(item.accountId === accountId && item.role === role)), profile] }, profile };
}
