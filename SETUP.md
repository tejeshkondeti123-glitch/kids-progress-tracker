# Set up saved progress and parent updates

The app uses Supabase to keep family records private and available across devices. Supabase and Vercel belong to your accounts; do not paste passwords, private keys, or email provider keys into chat or commit them to GitHub.

## 1. Create the database

1. Create a Supabase project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor** in that project.
3. Copy all of `supabase/schema.sql` into a new query and run it.
4. In **Authentication → URL Configuration**, set the site URL to your Vercel app address. Add that address to the allowed redirect URLs too.
5. In **Authentication → Providers → Email**, decide whether sign-up email confirmation should be enabled. If enabled, parents must confirm before signing in.

The schema creates family accounts, learner profiles, learning records, saved course progress, parent notes, and the home activity library. Row-level rules restrict each family to its own learner records.

## 2. Connect the Vercel app

In Supabase, open **Project Settings → API** and copy the project URL and the publishable/anon key. In Vercel, open the app project’s **Settings → Environment Variables** and add:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase publishable/anon key |

Add these for **Production**, **Preview**, and **Development** as appropriate. These two browser settings are intended to be public; database row-level security protects records. Never put a service-role key in a `VITE_` setting.

Redeploy the Vercel app after adding the settings. A parent can then create an account, sign in, and add a learner profile. Progress is saved to that family’s database account.

## 3. Turn on daily and weekly email

Email summaries use [Resend](https://resend.com/) and Vercel’s scheduled function. To enable them:

1. Verify a sending domain in Resend.
2. Add the following **server-only** variables in Vercel for Production:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | The same Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase’s service-role/secret key; keep server-only |
| `RESEND_API_KEY` | Your Resend API key |
| `DIGEST_FROM_EMAIL` | A sender address on the verified domain, for example `updates@yourdomain.com` |
| `CRON_SECRET` | A long random secret used only by the scheduled job |

The app schedules daily email at 17:00 UTC and sends weekly email on Sunday. Parents can turn either email off in the parent dashboard. The sender address must be permitted by your Resend account.

## Curriculum note

The included pathway is a general, play-based kindergarten framework with early literacy, mathematics, science, social studies, arts, computer literacy, music, movement, and Hindi/Tamil vocabulary activities. It is not mapped to a named national or school standard. Review it with your school before treating it as a formal assessment.
