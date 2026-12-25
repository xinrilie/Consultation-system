# Consultation System

Schedule and track academic consultations between students and faculty.
Built with Next.js 16, TypeScript, Tailwind CSS (shadcn/ui), and Supabase
(PostgreSQL, Auth, Row Level Security, Realtime).

## Roles

- **Student**: submits consultation requests, cancels pending requests, tracks history.
- **Faculty**: reviews requests assigned to them (approve or reject with a reason and notes).
- **Admin**: views all consultations, faculty list, and student list.

Authentication uses university email addresses. Students register with an NPM,
faculty members with a NIP/NIDN and a specialization.

## Local setup

### 1. Create the Supabase project

1. Create a project at https://supabase.com (region: Southeast Asia / Singapore).
2. Open SQL Editor and run the full contents of `supabase/schema.sql`.
3. Copy credentials from Project Settings, then API:
   project URL, anon key, and service role key.

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Create the first admin account

1. Open http://localhost:3000/register and create an account using the
   admin's university email. The profile row is created automatically.
2. Promote that account in Supabase SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@university.edu';
   ```

3. Sign in with that account. The sidebar shows Faculty and Students menus
   for admins only.

### 4. Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Add the four environment variables from `.env.local`. Change
   `NEXT_PUBLIC_APP_URL` to the production URL.
4. In Supabase Dashboard, Authentication, URL Configuration, add the Vercel
   domain to the redirect URL allow list:
   `https://your-app.vercel.app/auth/callback`.

## Database

Schema source of truth: `supabase/schema.sql`. Regenerate TypeScript types
after schema changes:

```bash
npx supabase gen types typescript --linked > src/types/database.types.ts
```

Row Level Security is enforced in PostgreSQL. Server actions also check the
signed-in user's role, so both layers must pass.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # run the production build
npm run lint    # ESLint
```
