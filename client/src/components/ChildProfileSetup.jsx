import React, { useState } from 'react';

export default function ChildProfileSetup({ onCreate }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('5');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onCreate({ name, age });
    } catch (issue) {
      setError(issue.message || 'Could not save this learner. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="parent-account-screen">
      <section className="parent-account-card">
        <div className="parent-account-icon" aria-hidden="true">🧒</div>
        <p className="parent-account-eyebrow">FIRST STEP</p>
        <h1>Add a learner</h1>
        <p className="parent-account-copy">Create a child profile to start a play-based learning journey and track progress across your devices.</p>
        <form onSubmit={submit} className="parent-account-form">
          <label>First name<input required maxLength={40} value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Age<select value={age} onChange={(event) => setAge(event.target.value)}>{[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          {error && <p className="parent-account-message" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Start learning'}</button>
        </form>
      </section>
    </main>
  );
}
