import React from 'react';

export default function InteractiveQuestion({ question, index, value, onChange }) {
  if (question.type === 'matching') {
    const selected = Array.isArray(value) ? value : question.pairs.map(() => -1);
    const choices = question.choices.map((label, i) => ({ label, i }));
    choices.push(choices.shift());
    return <div className="interactive-pairs">{question.pairs.map((pair, i) => <label key={i}>
      <span>{pair}</span><select value={selected[i] ?? -1} onChange={(event) => {
        const next = [...selected]; next[i] = Number(event.target.value); onChange(next);
      }}><option value={-1}>Choose a match</option>{choices.map((choice) => <option key={choice.i} value={choice.i}>{choice.label}</option>)}</select>
    </label>)}</div>;
  }
  if (question.type === 'sequence') {
    const initial = question.choices.map((_, i) => i);
    initial.push(initial.shift());
    const order = Array.isArray(value) ? value : initial;
    const move = (index, offset) => {
      const next = [...order];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      onChange(next);
    };
    return <ol className="interactive-order">{order.map((choice, i) => <li key={choice}>
      <span>{question.choices[choice]}</span>
      <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
      <button type="button" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
    </li>)}</ol>;
  }
  return <>
    {question.type === 'multiple_choice' && question.choices.map((choice, i) => <label className="school-option" key={i}>
      <input type="radio" name={'answer-' + index} checked={value === i} onChange={() => onChange(i)} />{choice}
    </label>)}
    {question.type === 'true_false' && [true, false].map((choice) => <label className="school-option" key={String(choice)}>
      <input type="radio" name={'answer-' + index} checked={value === choice} onChange={() => onChange(choice)} />{choice ? 'True' : 'False'}
    </label>)}
    {question.type === 'fill_blank' && <label>Your answer<input value={value || ''} onChange={(event) => onChange(event.target.value)} /></label>}
  </>;
}
