# One-time cloud setup (no terminal)

Your ratings live in **Supabase** (same kind of setup as the Emily calendar). **Anyone can browse** the site. Only **your account** can change ratings and reviews, and the database enforces that.

## Locking an existing site

Do these in order. If you run the lock (step 4) before the new version is live, you can't save until it is.

1. **Create your account.** In [Supabase](https://supabase.com/dashboard), open the project, then **Authentication** → **Users** → **Add user** → **Create new user**. Enter your email and a new password, and tick **Auto Confirm User**. Don't reuse the old site password, because it was checked inside the public page.
2. **Put the new version live** by merging it to `main`.
3. **Check it.** Open the site, click **Edit**, sign in, and save a rating.
4. **Lock the table.** In **SQL Editor** → **New query**, paste [`supabase/lock-show-reviews.sql`](../supabase/lock-show-reviews.sql), replace `OWNER_EMAIL` with your email, and click **Run**. It first copies the ratings to a private table, `show_reviews_backup`.
5. **Check it again.** Save another rating while signed in.

## Setting up from scratch

1. In **SQL Editor** → **New query**, paste [`supabase/show-reviews.sql`](../supabase/show-reviews.sql) and click **Run**.
2. In GitHub: **shows** repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Add these two (same names exactly):

   | Secret name | Value |
   |-------------|--------|
   | `VITE_SUPABASE_URL` | From Supabase → **Project Settings** → **API** → Project URL |
   | `VITE_SUPABASE_ANON_KEY` | From the same page → `anon` / publishable key |

3. Follow the steps under "Locking an existing site".

The publishable key is meant to be public. The rules on the table are what protect the ratings. The old `VITE_APP_PASSWORD` secret is no longer used and can be deleted.
