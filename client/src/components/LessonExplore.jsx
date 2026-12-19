import React, { useState } from 'react';
import { STARTER_LESSONS } from '../services/starterLessonContent';

const symbols = {
  English: '📖', Hindi: '🔤', Mathematics: '🔢', EVS: '🌱', Science: '🔬',
  'Social Science': '🗺️', 'Computer Literacy': '💻', Arts: '🎨', Music: '🎵', 'Physical Education': '🏃'
};

function BlockLab() {
  const [blocks, setBlocks] = useState(2);
  const [more, setMore] = useState(3);
  return <div className="block-lab">
    <div aria-label={blocks + ' green blocks'}>{Array.from({ length: blocks }, (_, i) => <i key={i} />)}</div>
    <b>+</b><div aria-label={more + ' yellow blocks'}>{Array.from({ length: more }, (_, i) => <i className="yellow" key={i} />)}</div>
    <b>= {blocks + more}</b>
    <button type="button" onClick={() => setBlocks((n) => (n + 1) % 6)}>Change first group</button>
    <button type="button" onClick={() => setMore((n) => (n + 1) % 6)}>Change second group</button>
  </div>;
}

export default function LessonExplore({ lesson }) {
  const unit = STARTER_LESSONS.find((item) => item.topic === lesson.topic && item.subject === lesson.subject && item.grade === lesson.grade);
  const [example, setExample] = useState(false);
  const [choice, setChoice] = useState(null);
  return <div className="lesson-explore">
    <div className="explore-stage"><span aria-hidden="true">{symbols[lesson.subject] || '🔎'}</span><strong>Explore the idea</strong></div>
    <p>{unit?.explanation || lesson.notes || 'Read the topic with your teacher before starting.'}</p>
    {lesson.topic.toLowerCase().includes('adding small groups') && <BlockLab />}
    {unit && <>
      <button type="button" onClick={() => setExample(!example)}>{example ? 'Hide worked example' : 'Reveal worked example'}</button>
      {example && <p className="explore-step">{unit.example}</p>}
      <p><strong>Try a practice question</strong></p>
      <p>{unit.check.prompt}</p>
      <div className="explore-choices">{unit.check.choices.map((option, index) => <button type="button" key={index} aria-pressed={choice === index} onClick={() => setChoice(index)}>{option}</button>)}</div>
      {choice !== null && <p role="status">{choice === unit.check.answer ? 'That matches the example. Well done!' : 'Try the worked example and think again.'}</p>}
    </>}
  </div>;
}
