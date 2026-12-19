import assert from 'node:assert/strict';
import { loadWorkspace, saveWorkspaceProfile } from './src/services/schoolWorkspaceStore.js';

const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
let data = loadWorkspace();
const room = data.classes[0];
const existing = data.students[0];
let result = saveWorkspaceProfile(data, 'account-1', 'Student', {
  name: existing.alias, classCode: room.code, interests: 'Science, Art', hobbies: 'Reading', favourites: 'Maths'
});
assert.equal(result.profile.studentId, existing.id);
assert.deepEqual(result.data.students[0].profile.interests, ['Science', 'Art']);
data = result.data;
result = saveWorkspaceProfile(data, 'account-1', 'Student', { name: 'New name', interests: 'Music', hobbies: '', favourites: '' });
assert.equal(result.profile.studentId, existing.id);
assert.equal(result.data.students[0].alias, 'New name');
assert.equal(result.data.accountProfiles.length, 1);
assert.throws(() => saveWorkspaceProfile(data, 'account-2', 'Student', { name: 'Learner', classCode: 'INVALID' }));
result = saveWorkspaceProfile(data, 'account-3', 'Teacher', { name: 'Teacher A', interests: '', hobbies: '', favourites: '' });
assert.equal(result.profile.role, 'Teacher');
assert.equal(result.data.students.length, data.students.length);
console.log('Profile creation, editing and student interest sharing tests passed.');
