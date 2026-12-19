import assert from 'node:assert/strict';
import { libraryForGrade, answerMatches, recordLibraryPractice } from './src/services/activityLibrary.js';

let count = 0;
for (let grade = 1; grade <= 6; grade++) {
  const library = libraryForGrade(grade);
  assert.ok(library.length > 0);
  for (const activity of library) {
    count++;
    assert.ok(activity.tasks.length > 0, activity.title);
    for (const task of activity.tasks) {
      assert.ok(task.prompt && task.explanation, activity.title);
      assert.ok(answerMatches(task, task.answer), activity.title);
      if (task.type === 'multiple_choice') assert.ok(task.answer >= 0 && task.answer < task.choices.length, activity.title);
      if (task.type === 'matching' || task.type === 'sequence') assert.ok(task.answer.length === task.choices.length, activity.title);
    }
  }
}
const activity = libraryForGrade(1)[0];
const data = { students: [{ id: 's', classIds: ['c'] }], lessons: [], attempts: [] };
const result = recordLibraryPractice(data, { activity, studentId: 's', classId: 'c', answers: activity.tasks.map((task) => task.answer), hints: {}, durationSeconds: 20 });
assert.equal(result.attempt.score, activity.tasks.length);
assert.equal(result.data.lessons[0].status, 'practice');
assert.equal(data.attempts.length, 0);
console.log('Validated ' + count + ' activity cards and practice recording.');
