import React, { useRef, useState } from 'react';
import { recordLearningActivity } from '../services/api';
import { sounds } from '../services/soundEffects';

export default function GuidedLearningActivity({ level, childId, onClose, onCompleteActivity }) {
  const sessionStartedAt = useRef(Date.now());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  if (!level?.questions?.length) return null;
  const question = level.questions[questionIndex];
  const isLast = questionIndex === level.questions.length - 1;

  const submitAnswer = async () => {
    if (selected === null) return;
    const nextCorrect = correct + (selected === question.answer ? 1 : 0);
    const nextAttempts = attempts + 1;
    if (!isLast) {
      setCorrect(nextCorrect);
      setAttempts(nextAttempts);
      setQuestionIndex((current) => current + 1);
      setSelected(null);
      return;
    }

    const status = nextCorrect === level.questions.length
      ? 'mastered'
      : nextCorrect >= 2 ? 'practiced' : 'needs_more_practice';
    setIsSaving(true);
    setError('');
    try {
      await recordLearningActivity(childId, {
        domain: level.subject,
        subject: level.subject,
        skill: level.skill,
        description: `${level.title}: ${nextCorrect} of ${level.questions.length} challenge questions correct on the first try.`,
        status,
        correctCount: nextCorrect,
        questionCount: level.questions.length,
        attemptCount: nextAttempts,
        durationSeconds: Math.round((Date.now() - sessionStartedAt.current) / 1000),
      });
      sounds.playFanfare();
      onCompleteActivity?.({ skill: level.skill, status, correctCount: nextCorrect, questionCount: level.questions.length });
      onClose();
    } catch (issue) {
      setError(issue.message || 'Your result could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="game-overlay" role="dialog" aria-modal="true" aria-labelledby="guided-title">
      <section className="game-modal-card guided-learning-card">
        <header className="guided-learning-header">
          <span className="guided-learning-icon" aria-hidden="true">{level.icon}</span>
          <div><small>{level.subject} · Activity {level.levelNum} of 12</small><h2 id="guided-title">{level.title}</h2></div>
          <button type="button" className="game-close-btn" aria-label="Close activity" onClick={onClose}>×</button>
        </header>
        <div className="guided-learning-body">
          <div className="guided-learning-inquiry"><strong>Wonder together</strong><p>{level.inquiry}</p></div>
          <div className="guided-learning-action"><strong>Try this with a grown-up</strong><p>{level.action}</p></div>
          <div className="guided-learning-question">
            <p className="guided-learning-progress">Quick challenge {questionIndex + 1} of {level.questions.length}</p>
            <h3>{question.prompt}</h3>
            <div className="guided-learning-choices">
              {question.choices.map((choice, index) => (
                <button
                  key={choice}
                  type="button"
                  className={`guided-learning-choice ${selected === index ? 'selected' : ''}`}
                  disabled={selected !== null || isSaving}
                  onClick={() => { setSelected(index); sounds.playPop(460); }}
                >{choice}</button>
              ))}
            </div>
            {selected !== null && <p className={`guided-learning-feedback ${selected === question.answer ? 'correct' : 'retry'}`} role="status">
              {selected === question.answer ? 'That’s right! Nice noticing.' : 'Good try. Let’s keep exploring together.'}
            </p>}
            {error && <p className="parent-account-message" role="alert">{error}</p>}
            <button type="button" className="guided-learning-next" disabled={selected === null || isSaving} onClick={submitAnswer}>
              {isSaving ? 'Saving your progress…' : isLast ? 'Save and finish' : 'Next question'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
