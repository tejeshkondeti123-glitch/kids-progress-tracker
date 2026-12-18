import React, { useEffect, useState } from 'react';
import { fetchEmailPreferences, fetchWeeklySummary, updateEmailPreferences } from '../services/api';

export default function ParentUpdatesView({ childId, childName }) {
  const [preferences, setPreferences] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    Promise.all([fetchEmailPreferences(), fetchWeeklySummary(childId)])
      .then(([emailSettings, weekly]) => {
        if (!current) return;
        setPreferences(emailSettings);
        setSummary(weekly);
      })
      .catch((issue) => { if (current) setError(issue.message || 'Could not load parent updates.'); });
    return () => { current = false; };
  }, [childId]);

  const changePreference = async (field, checked) => {
    const updated = { ...preferences, [field]: checked };
    setPreferences(updated);
    setBusy(true);
    setError('');
    try {
      await updateEmailPreferences(updated);
    } catch (issue) {
      setError(issue.message || 'Could not save email preferences.');
      setPreferences((previous) => ({ ...previous, [field]: !checked }));
    } finally {
      setBusy(false);
    }
  };

  if (error && !preferences) return <section className="parent-updates-panel" role="alert"><p>{error}</p></section>;
  if (!preferences || !summary) return <section className="parent-updates-panel" aria-busy="true"><p>Loading family updates…</p></section>;

  return (
    <section className="parent-updates-panel">
      <header className="parent-updates-header">
        <span aria-hidden="true">📬</span>
        <div><h2>Updates for your family</h2><p>Daily and weekly learning summaries for {childName}.</p></div>
      </header>

      <div className="parent-update-preferences">
        <p className="parent-update-email">Email updates go to <strong>{preferences.email}</strong></p>
        <label className="parent-update-toggle">
          <span><strong>Daily email</strong><small>A short summary of today’s activities.</small></span>
          <input type="checkbox" checked={preferences.daily_email} disabled={busy} onChange={(event) => changePreference('daily_email', event.target.checked)} />
        </label>
        <label className="parent-update-toggle">
          <span><strong>Weekly email</strong><small>A seven-day learning journey recap, sent on Sundays.</small></span>
          <input type="checkbox" checked={preferences.weekly_email} disabled={busy} onChange={(event) => changePreference('weekly_email', event.target.checked)} />
        </label>
        {error && <p className="parent-account-message" role="alert">{error}</p>}
      </div>

      <div className="parent-weekly-summary">
        <div className="parent-weekly-title"><div><h3>This week</h3><p>{summary.weekStart} to {summary.weekEnd}</p></div><span>🌿</span></div>
        <div className="parent-weekly-metrics">
          <div><strong>{summary.activityCount}</strong><span>activities</span></div>
          <div><strong>{summary.learningMinutes || '—'}</strong><span>learning minutes</span></div>
          <div><strong>{summary.accuracyPercent === null ? '—' : `${summary.accuracyPercent}%`}</strong><span>first-try accuracy</span></div>
        </div>
        {summary.subjects.length > 0 && <p className="parent-weekly-subjects">Explored: {summary.subjects.join(' · ')}</p>}
        {!summary.activityCount && <p className="parent-weekly-empty">Learning activities will appear here as your child uses the app.</p>}
      </div>

      <div className="parent-updates-note">
        <h3>Parent notes</h3>
        {summary.recentNotes.length ? summary.recentNotes.map((note) => (
          <article key={note.id}><strong>{note.activityTitle || 'Home learning note'}</strong><p>{note.note || note.observation}</p><time>{new Date(note.createdAt || note.created_at).toLocaleDateString()}</time></article>
        )) : <p>Notes you add in Home Play will be saved to this learner’s record and visible on your other signed-in devices.</p>}
      </div>
    </section>
  );
}
