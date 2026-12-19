import React from 'react';
import BrandMark from './BrandMark';

const roles = [
  { name: 'Teacher', icon: '👩‍🏫', text: 'Plan lessons, assign activities and follow learning progress.' },
  { name: 'Student', icon: '🎒', text: 'Explore lessons, practise and complete check-ups.' },
  { name: 'Administrator', icon: '🏫', text: 'Organise classes and manage school learning materials.' },
];

export default function RoleWelcome({ onSelect }) {
  return <main className="role-welcome">
    <section className="role-welcome-inner">
      <BrandMark /><p className="school-eyebrow">SCHOOL LEARNING JOURNEY</p>
      <h1>Welcome to your learning space</h1>
      <p>Choose how you would like to use the app.</p>
      <div className="role-cards">{roles.map((role) => <button key={role.name} type="button" onClick={() => onSelect(role.name)}>
        <span className="role-icon" aria-hidden="true">{role.icon}</span>
        <strong>{role.name}</strong><span>{role.text}</span><b>Continue →</b>
      </button>)}</div>
      <p className="role-footnote">School workspace preview · Parent updates are shared by email or SMS.</p>
    </section>
  </main>;
}
