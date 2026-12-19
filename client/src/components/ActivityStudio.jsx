import React, { useState } from 'react';
import { assignLesson } from '../services/schoolWorkspaceStore';
import InteractiveQuestion from './InteractiveQuestion';

const subjects = ['English', 'Hindi', 'Mathematics', 'EVS', 'Science', 'Social Science', 'Computer Literacy', 'Arts', 'Music', 'Physical Education'];

function createQuestion(type, prompt, lines, correct) {
  const entries = lines.split('\n').map((line) => line.trim()).filter(Boolean);
  if (!prompt.trim() || entries.length < 2) throw new Error('Add a question and at least two items.');
  if (type === 'matching') {
    const pairs = entries.map((line) => line.split('|').map((part) => part.trim()));
    if (pairs.some((pair) => pair.length !== 2 || !pair[0] || !pair[1])) throw new Error('Write each pair as word | match.');
    if (new Set(pairs.map((pair) => pair[1])).size !== pairs.length) throw new Error('Each match must be unique.');
    return { type, prompt: prompt.trim(), pairs: pairs.map((pair) => pair[0]), choices: pairs.map((pair) => pair[1]), answer: pairs.map((_, i) => i) };
  }
  if (type === 'sequence') return { type, prompt: prompt.trim(), choices: entries, answer: entries.map((_, i) => i) };
  if (!Number.isInteger(correct) || correct < 0 || correct >= entries.length) throw new Error('Choose a valid correct answer number.');
  return { type: 'multiple_choice', prompt: prompt.trim(), choices: entries, answer: correct };
}

export default function ActivityStudio({ classId, grade, students, update }) {
  const [type, setType] = useState('matching');
  const [subject, setSubject] = useState('Mathematics');
  const [topic, setTopic] = useState('');
  const [prompt, setPrompt] = useState('');
  const [lines, setLines] = useState('');
  const [correct, setCorrect] = useState(1);
  const [minutes, setMinutes] = useState(10);
  const [target, setTarget] = useState('all');
  const [preview, setPreview] = useState(null);
  const [answer, setAnswer] = useState(undefined);
  const [error, setError] = useState('');
  const resetPreview = () => { setPreview(null); setAnswer(undefined); setError(''); };
  const showPreview = () => {
    try { setPreview(createQuestion(type, prompt, lines, Number(correct) - 1)); setAnswer(undefined); setError(''); }
    catch (issue) { setError(issue.message); }
  };
  const publish = (event) => {
    event.preventDefault();
    try {
      if (!classId || !topic.trim() || !Number.isInteger(Number(minutes)) || Number(minutes) < 1 || Number(minutes) > 180) throw new Error('Choose a class, topic and time limit.');
      const question = createQuestion(type, prompt, lines, Number(correct) - 1);
      const result = update((old) => assignLesson(old, {
        classId, grade, subject, topic: topic.trim(), notes: 'Interactive activity created by the teacher.',
        source: 'Teacher activity', target, minutes: Number(minutes), questions: [question], taughtOn: new Date().toISOString().slice(0, 10)
      }), 'Interactive activity assigned.');
      if (result) { setPrompt(''); setLines(''); resetPreview(); }
    } catch (issue) { setError(issue.message); }
  };
  return <section className="school-panel">
    <h2>Activity builder</h2><p>Create an interactive activity for the selected class.</p>
    <form onSubmit={publish}>
      <label>Activity type<select value={type} onChange={(event) => { setType(event.target.value); resetPreview(); }}>
        <option value="matching">Matching game</option><option value="sequence">Put in order</option><option value="multiple_choice">Quiz</option>
      </select></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Topic<input required value={topic} onChange={(event) => setTopic(event.target.value)} /></label>
      <label>Instruction<input required value={prompt} onChange={(event) => { setPrompt(event.target.value); resetPreview(); }} placeholder="Match each word to its picture" /></label>
      <label>{type === 'matching' ? 'Pairs, one per line (word | match)' : type === 'sequence' ? 'Steps in correct order, one per line' : 'Choices, one per line'}
        <textarea required rows="5" value={lines} onChange={(event) => { setLines(event.target.value); resetPreview(); }} /></label>
      {type === 'multiple_choice' && <label>Correct choice number<input type="number" min="1" value={correct} onChange={(event) => { setCorrect(event.target.value); resetPreview(); }} /></label>}
      <label>Assign to<select value={target} onChange={(event) => setTarget(event.target.value)}><option value="all">Whole class</option>{students.map((student) => <option key={student.id} value={student.id}>{student.alias}</option>)}</select></label>
      <label>Time limit (minutes)<input type="number" min="1" max="180" value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>
      <button type="button" onClick={showPreview}>Preview activity</button>
      {error && <p role="alert">{error}</p>}
      {preview && <div className="activity-preview"><strong>{preview.prompt}</strong><InteractiveQuestion question={preview} index="preview" value={answer} onChange={setAnswer} /></div>}
      <button>Assign activity</button>
    </form>
  </section>;
}
