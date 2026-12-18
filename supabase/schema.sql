-- Run once in the Supabase SQL Editor for this app.
create extension if not exists pgcrypto;

create table if not exists public.parent_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  daily_email boolean not null default true,
  weekly_email boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(id) on delete cascade,
  name text not null,
  age integer not null check (age between 3 and 12),
  avatar text not null default 'default',
  created_at timestamptz not null default now()
);

create table if not exists public.learning_activities (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  curriculum_domain text not null default 'Math',
  subject text not null,
  skill text not null,
  description text not null default '',
  completed_at timestamptz not null default now(),
  status text not null check (status in ('practiced', 'needs_more_practice', 'mastered')),
  correct_count integer not null default 0 check (correct_count >= 0),
  question_count integer not null default 0 check (question_count >= 0),
  attempt_count integer not null default 1 check (attempt_count >= 1),
  duration_seconds integer not null default 0 check (duration_seconds >= 0)
);

create table if not exists public.real_world_activities (
  id text primary key,
  skill text not null,
  subject text not null default 'Life Skills',
  title text not null,
  description text not null,
  instructions jsonb not null default '[]'::jsonb,
  duration text not null default '5 minutes',
  reason text not null default ''
);

insert into public.real_world_activities (id, skill, subject, title, description, instructions, duration, reason) values
('home_counting', 'Counting 1-10', 'Mathematics', 'Count a Small Collection', 'Count a few familiar objects together.', '["Choose up to five safe objects.", "Touch each object once while counting aloud.", "Ask how many there are altogether."]', '5 minutes', 'Touch-counting connects number words to real objects.'),
('home_shapes', 'Shapes', 'Mathematics', 'Shape Hunt at Home', 'Find familiar shapes around a room.', '["Choose one shape such as a circle.", "Find two objects with that shape.", "Describe what is the same and different."]', '5 minutes', 'Noticing shapes in everyday places supports visual reasoning.'),
('home_letters', 'Letter Sounds', 'Languages', 'Beginning Sound Hunt', 'Find objects whose names start with a sound.', '["Choose a familiar letter sound.", "Find an object that starts with that sound.", "Say the word slowly together."]', '5 minutes', 'Connecting sounds to familiar words builds early phonological awareness.'),
('home_story', 'Story Comprehension', 'Languages', 'Tell What Happens Next', 'Retell a favorite story or a small event from today.', '["Ask what happened first.", "Ask what happened next.", "Invite your child to imagine a possible ending."]', '5 minutes', 'Retelling supports memory, sequencing and expressive language.'),
('home_addition', 'Addition', 'Mathematics', 'Join Two Small Groups', 'Combine two tiny groups of familiar objects.', '["Place one or two objects in each of two groups.", "Bring the groups together.", "Count the total objects together."]', '5 minutes', 'Combining objects makes early addition concrete and playful.'),
('home_science', 'Plants & Living Things', 'Science', 'Look Closely at a Plant', 'Observe a plant and describe a detail.', '["With a grown-up, look at a leaf or seed.", "Describe one detail you notice.", "Wonder aloud what the plant may need."]', '5 minutes', 'Observation and questions are the start of scientific inquiry.'),
('home_community', 'Family and Community', 'Social Studies', 'People Who Help Us', 'Talk about how people support one another.', '["Name one person who helps your family or community.", "Describe what they do.", "Think of one kind way you can help someone."]', '5 minutes', 'This builds belonging, empathy and awareness of community roles.'),
('home_arts', 'Creative Expression', 'Arts', 'Make a Color Story', 'Use colors and shapes to share an idea.', '["Choose three colors.", "Make a small picture or shape pattern.", "Tell someone what you wanted to show."]', '10 minutes', 'Art encourages choice, fine-motor practice and self-expression.'),
('home_music', 'Rhythm and Patterns', 'Music', 'Clap and Tap a Pattern', 'Create and repeat a simple sound pattern.', '["Clap twice and tap your knees once.", "Repeat the pattern together.", "Invite your child to invent a new pattern."]', '5 minutes', 'Listening and repeating rhythms support attention and patterning.'),
('home_digital', 'Digital Safety', 'Computer Literacy', 'Create with a Grown-up', 'Use a digital tool together and practise asking first.', '["Ask a trusted grown-up before opening an app.", "Draw a shape or listen to a story together.", "Never share private details online."]', '5 minutes', 'Guided device use builds early digital confidence and safety habits.'),
('home_movement', 'Movement and Coordination', 'Physical Education', 'Move and Balance', 'Try gentle movements in a safe open space.', '["Clear a safe space with a grown-up.", "Try five gentle jumps or a short balance pose.", "Rest or stop if anything hurts."]', '5 minutes', 'Movement builds coordination and healthy body awareness.'),
('home_languages', 'Hindi and Tamil Vocabulary', 'Languages', 'Say Hello in Two Languages', 'Practise a greeting in Hindi and Tamil.', '["Try नमस्ते (namaste) in Hindi.", "Try வணக்கம் (vanakkam) in Tamil.", "Ask a family member to share another greeting."]', '5 minutes', 'Using familiar greetings builds language confidence and respect for multilingual families.')
on conflict (id) do update set
  skill = excluded.skill, subject = excluded.subject, title = excluded.title,
  description = excluded.description, instructions = excluded.instructions,
  duration = excluded.duration, reason = excluded.reason;

create table if not exists public.parent_observations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  activity_id text references public.real_world_activities(id) on delete set null,
  observation text not null check (observation in ('independent', 'needed_help', 'difficult', 'enjoyed')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.course_progress (
  child_id uuid primary key references public.children(id) on delete cascade,
  completed_level_ids jsonb not null default '[]'::jsonb,
  current_level_num integer not null default 1,
  is_graduated boolean not null default false,
  all_unlocked boolean not null default false,
  stars integer not null default 18 check (stars >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.digest_deliveries (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(id) on delete cascade,
  digest_date date not null,
  kind text not null check (kind in ('daily', 'weekly')),
  sent_at timestamptz not null default now(),
  unique (parent_id, digest_date, kind)
);
alter table public.digest_deliveries enable row level security;

create index if not exists learning_activities_child_completed_idx
  on public.learning_activities (child_id, completed_at desc);
create index if not exists parent_observations_child_created_idx
  on public.parent_observations (child_id, created_at desc);

alter table public.parent_profiles enable row level security;
alter table public.children enable row level security;
alter table public.learning_activities enable row level security;
alter table public.real_world_activities enable row level security;
alter table public.parent_observations enable row level security;
alter table public.course_progress enable row level security;

create policy "Parents manage their own profile" on public.parent_profiles
  for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Parents manage their children" on public.children
  for all to authenticated using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy "Parents manage activities for their children" on public.learning_activities
  for all to authenticated using (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  );
create policy "Signed in users can read home activities" on public.real_world_activities
  for select to authenticated using (true);
create policy "Parents manage observations for their children" on public.parent_observations
  for all to authenticated using (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  );
create policy "Parents manage progress for their children" on public.course_progress
  for all to authenticated using (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
  );

create or replace function public.handle_new_parent()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.parent_profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_parent_profile on auth.users;
create trigger on_auth_user_created_parent_profile
  after insert or update of email on auth.users
  for each row execute procedure public.handle_new_parent();

-- Parent reports use signed-in accounts only. Keep the service-role key server-side.
grant select, insert, update, delete on public.parent_profiles, public.children,
  public.learning_activities, public.parent_observations, public.course_progress to authenticated;
grant select on public.real_world_activities to authenticated;

