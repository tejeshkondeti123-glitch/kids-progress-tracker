import React, { useState } from 'react';
import BrandMark from './BrandMark';
import { saveWorkspaceProfile } from '../services/schoolWorkspaceStore';

export default function WorkspaceProfileSetup({ accountId, role, profile, update, message, onDone, onCancel, onBack, onSignOut }) {
  const [name, setName] = useState(profile?.name || '');
  const [interests, setInterests] = useState(profile?.interests?.join(', ') || '');
  const [hobbies, setHobbies] = useState(profile?.hobbies?.join(', ') || '');
  const [favourites, setFavourites] = useState(profile?.favourites?.join(', ') || '');
  const [classCode, setClassCode] = useState('');
  const [error, setError] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const result = update((old) => saveWorkspaceProfile(old, accountId, role, { name, interests, hobbies, favourites, classCode }));
    if (result) onDone();
    else setError('Your profile could not be saved. Check the name and class code, then try again.');
  };
  return <main className="parent-account-screen">
    <section className="parent-account-card profile-setup">
      <BrandMark compact />
      <p className="parent-account-eyebrow">{role} profile</p>
      <h1>{profile ? 'Edit your profile' : 'Tell us about yourself'}</h1>
      <p className="parent-account-copy">Your name personalises your welcome. {role === 'Student' ? 'Your teacher can see the interests you choose to share.' : 'Your profile is saved in this browser.'}</p>
      <form className="parent-account-form" onSubmit={submit}>
        <label>Your name<input required maxLength="80" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Interests <small>Optional, separated by commas</small><input maxLength="400" value={interests} onChange={(event) => setInterests(event.target.value)} placeholder="Science, drawing, space" /></label>
        <label>Hobbies <small>Optional</small><input maxLength="400" value={hobbies} onChange={(event) => setHobbies(event.target.value)} placeholder="Reading, cricket" /></label>
        <label>Favourites <small>Optional</small><input maxLength="400" value={favourites} onChange={(event) => setFavourites(event.target.value)} placeholder="Favourite subjects, stories or games" /></label>
        {role === 'Student' && !profile?.studentId && <label>Class code <small>Optional. Use your teacher's code to join an existing class in this browser.</small>
          <input value={classCode} onChange={(event) => setClassCode(event.target.value)} placeholder="Enter class code" /></label>}
        {(message || error) && <p role="alert">{message || error}</p>}
        <button>Save profile and continue</button>
      </form>
      {onCancel ? <button type="button" className="parent-account-toggle" onClick={onCancel}>Cancel</button> :
        <button type="button" className="parent-account-toggle" onClick={onBack}>Choose another workspace</button>}
      {onSignOut && <button type="button" className="parent-account-toggle" onClick={onSignOut}>Sign out</button>}
      <p className="parent-account-footnote">Profiles are stored in this browser for the school preview. Use sample information.</p>
    </section>
  </main>;
}
