import assert from 'node:assert/strict';
import { loadWorkspace, saveWorkspace, addClass, enrollStudent, promoteStudent, joinClass, assignLesson, studentClassLessons } from './src/services/schoolWorkspaceStore.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value)
};
let data = loadWorkspace();
const firstClass = data.classes[0].id;
let result = addClass(data, { name: 'Class 3 B', grade: 3, teacher: 'Teacher B', academicYear: '2026-27' });
data = result.data;
const classroom = result.classroom;
result = enrollStudent(data, classroom.id, 'Sample learner');
data = result.data;
const student = result.student;
result = assignLesson(data, { classId: classroom.id, grade: 3, subject: 'Mathematics', topic: 'Equal groups', target: 'all', minutes: 10, questions: [] });
data = result.data;
assert.equal(studentClassLessons(data, student.id, classroom.id)[0].topic, 'Equal groups');
assert.equal(studentClassLessons(data, student.id, firstClass).length, 0);
assert.equal(studentClassLessons(data, data.students[0].id, classroom.id).length, 0);
saveWorkspace(data);
assert.equal(studentClassLessons(loadWorkspace(), student.id, classroom.id).length, 1);
data = promoteStudent(data, data.students[0].id, classroom.id);
assert.equal(studentClassLessons(data, data.students[0].id, classroom.id).length, 1);
result = joinClass(data, classroom.code, '', data.students[1].id);
assert.equal(result.data.students.length, data.students.length);
assert.equal(studentClassLessons(result.data, data.students[1].id, classroom.id).length, 1);
console.log('Class enrollment, assignment and saved workspace flow passed.');
