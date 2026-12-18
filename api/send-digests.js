const DAY = 24 * 60 * 60 * 1000;

function utcDate(date) {
  return date.toISOString().slice(0, 10);
}

async function databaseRequest(path, method = 'GET', body) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error('Database email settings are missing.');
  return fetch(`${base}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function getRows(path) {
  const response = await databaseRequest(path);
  if (!response.ok) throw new Error(`Database request failed (${response.status}).`);
  return response.json();
}

function emailText(childRows, kind, startDate, endDate) {
  const title = kind === 'weekly' ? 'Your child’s weekly learning update' : 'Your child’s daily learning update';
  const lines = [title, `${startDate}${kind === 'weekly' ? ` to ${endDate}` : ''}`, ''];
  if (!childRows.length || childRows.every((child) => !child.activities.length)) {
    lines.push('There were no recorded learning activities in this period.');
    return lines.join('\n');
  }
  childRows.forEach((child) => {
    lines.push(`${child.name} (${child.activities.length} activities)`);
    child.activities.forEach((activity) => {
      const accuracy = activity.question_count > 0
        ? ` • ${activity.correct_count}/${activity.question_count} correct on the first try`
        : '';
      lines.push(`• ${activity.subject}: ${activity.skill}${accuracy}`);
    });
    lines.push('');
  });
  lines.push('Open the parent dashboard to see the full learning journey and add a note.');
  return lines.join('\n');
}

async function sendEmail(profile, kind, date, childRows, startDate, endDate) {
  const from = process.env.DIGEST_FROM_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;
  if (!from || !resendKey) throw new Error('Email delivery settings are missing.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `learning-digest-${profile.id}-${kind}-${date}`,
    },
    body: JSON.stringify({
      from,
      to: [profile.email],
      subject: kind === 'weekly' ? 'Your weekly learning update' : 'Your daily learning update',
      text: emailText(childRows, kind, startDate, endDate),
    }),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}.`);
}

async function alreadySent(parentId, kind, date) {
  const query = new URLSearchParams({
    select: 'id', parent_id: `eq.${parentId}`, kind: `eq.${kind}`, digest_date: `eq.${date}`, limit: '1',
  });
  return (await getRows(`digest_deliveries?${query}`)).length > 0;
}

async function markSent(parentId, kind, date) {
  const response = await databaseRequest('digest_deliveries', 'POST', [{ parent_id: parentId, kind, digest_date: date }]);
  if (!response.ok) throw new Error(`Could not record email delivery (${response.status}).`);
}

async function loadChildRows(children, startDate) {
  const rows = [];
  for (const child of children) {
    const activities = await getRows(`learning_activities?${new URLSearchParams({
      select: 'subject,skill,correct_count,question_count,completed_at',
      child_id: `eq.${child.id}`,
      completed_at: `gte.${startDate}T00:00:00.000Z`,
      order: 'completed_at.asc',
    })}`);
    rows.push({ name: child.name, activities });
  }
  return rows;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const now = new Date();
    const today = utcDate(now);
    const isSunday = now.getUTCDay() === 0;
    const weeklyStart = utcDate(new Date(now.getTime() - 6 * DAY));
    const profiles = await getRows('parent_profiles?select=id,email,daily_email,weekly_email');
    let sent = 0;

    for (const profile of profiles) {
      const children = await getRows(`children?${new URLSearchParams({ select: 'id,name', parent_id: `eq.${profile.id}` })}`);

      const deliveries = [];
      if (profile.daily_email && !(await alreadySent(profile.id, 'daily', today))) {
        deliveries.push({ kind: 'daily', start: today });
      }
      if (isSunday && profile.weekly_email && !(await alreadySent(profile.id, 'weekly', today))) {
        deliveries.push({ kind: 'weekly', start: weeklyStart });
      }
      for (const delivery of deliveries) {
        if (!profile.email) continue;
        const childRows = await loadChildRows(children, delivery.start);
        await sendEmail(profile, delivery.kind, today, childRows, delivery.start, today);
        await markSent(profile.id, delivery.kind, today);
        sent += 1;
      }
    }
    return res.status(200).json({ success: true, digestsSent: sent });
  } catch (error) {
    console.error('Scheduled learning digest failed:', error.message);
    return res.status(500).json({ error: 'Could not send learning digest.' });
  }
};
