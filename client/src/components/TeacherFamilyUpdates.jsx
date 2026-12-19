import React, { useState } from 'react';
import { addNote, saveFamilyContact } from '../services/schoolWorkspaceStore';
import { makeFamilyUpdate } from '../services/familyUpdates';

export default function TeacherFamilyUpdates({ data, classId, update }) {
  const students = data.students.filter((student) => student.classIds.includes(classId));
  const [selected, setSelected] = useState(students[0]?.id || '');
  const studentId = students.some((student) => student.id === selected) ? selected : '';
  return <section className="school-panel">
    <h2>Family learning updates</h2>
    <p>Prepare an update from teacher-released results. Families receive it by email or SMS and do not need to join the class.</p>
    <label>Student<select value={studentId} onChange={(event) => setSelected(event.target.value)}>
      <option value="">Choose student</option>
      {students.map((student) => <option key={student.id} value={student.id}>{student.alias}</option>)}
    </select></label>
    {studentId && <UpdateEditor key={studentId} data={data} studentId={studentId} update={update} />}
    <p className="school-hint">This preview saves contacts on this device. Sharing opens your email or messaging app for you to send the update.</p>
  </section>;
}

function UpdateEditor({ data, studentId, update }) {
  const contact = (data.familyContacts || []).find((item) => item.studentId === studentId) || {};
  const [email, setEmail] = useState(contact.email || '');
  const [phone, setPhone] = useState(contact.phone || '');
  const [period, setPeriod] = useState('daily');
  const [reply, setReply] = useState('');
  const [edited, setEdited] = useState(null);
  const generated = makeFamilyUpdate(data, studentId, period);
  const body = edited === null ? generated : edited;
  const subject = period === 'weekly' ? 'Weekly learning update' : 'Daily learning update';
  const save = (event) => {
    event.preventDefault();
    update((old) => saveFamilyContact(old, studentId, { email: email.trim(), phone: phone.trim() }), 'Family contact saved on this device.');
  };
  const emailLink = 'mailto:' + encodeURIComponent(email.trim()) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  const smsLink = 'sms:' + encodeURIComponent(phone.trim()) + '?body=' + encodeURIComponent(body);
  return <>
    <form onSubmit={save}>
      <label>Parent email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Parent email address" /></label>
      <label>Parent mobile number<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Include country code" /></label>
      <button>Save contact</button>
    </form>
    <label>Update period<select value={period} onChange={(event) => { setPeriod(event.target.value); setEdited(null); }}>
      <option value="daily">Today</option><option value="weekly">Last 7 days</option>
    </select></label>
    {!generated ? <p>No released results for this period yet.</p> : <>
      <label>Review and edit message<textarea rows="12" value={body} onChange={(event) => setEdited(event.target.value)} /></label>
      <div className="school-share-actions">
        {email.trim() && body.trim() && <a href={emailLink}>Open email</a>}
        {phone.trim() && body.trim() && <a href={smsLink}>Open SMS</a>}
      </div>
      <p className="school-hint">Review the recipient and message before sending. SMS may be split into multiple messages.</p>
    </>}
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!reply.trim()) return;
      update((old) => addNote(old, studentId, reply, 'Parent reply'), 'Parent reply recorded on this device.');
      setReply('');
    }}>
      <label>Parent reply or home observation<textarea required value={reply} onChange={(event) => setReply(event.target.value)} /></label>
      <button>Record reply</button>
    </form>
  </>;
}
