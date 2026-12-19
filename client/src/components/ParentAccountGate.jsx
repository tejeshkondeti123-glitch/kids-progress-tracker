import React, { useState } from 'react';
import { supabase } from '../services/supabase';

export default function ParentAccountGate({ role, onBack }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      const result = mode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (mode === 'signup' && !result.data.session) {
        setMessage('Check your email to confirm your account, then come back and sign in.');
      }
    } catch (error) {
      setMessage(error.message || 'Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="parent-account-screen">
      <section className="parent-account-card">
        <div className="parent-account-icon" aria-hidden="true">🌱</div>
        <p className="parent-account-eyebrow">{role || 'SCHOOL'} WORKSPACE</p>
        <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="parent-account-copy">Sign in to open your selected school workspace.</p>
        <form onSubmit={submit} className="parent-account-form">
          <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {message && <p className="parent-account-message" role="status">{message}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
        </form>
        <button type="button" className="parent-account-toggle" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); }}>
          {mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
        <button type="button" className="parent-account-toggle" onClick={onBack}>Choose another role</button>
        <p className="parent-account-footnote">School workspaces currently use sample records saved on this device.</p>
      </section>
    </main>
  );
}
