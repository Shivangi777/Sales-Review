# Global Teams AI — Call Review

Next.js 14 (App Router) + Tailwind + Recharts dashboard that scores sales calls against the
Triage Notes, New Appointments, Objection Handling and Post-Triage scripts.

## Run
    npm install
    npm run dev        # http://localhost:3000
    npm run build      # static site in ./out (host anywhere: Vercel, Netlify, S3, cPanel)

## Login
Email `admin@gteams.ai`. The password is shared separately. Only a SHA-256 hash of
`email:password` is stored (lib/data.ts → AUTH_HASH). To change it, generate a new hash:

    node -e "console.log(require('crypto').createHash('sha256').update('admin@gteams.ai:NEW_PASSWORD').digest('hex'))"

Note: this is a client-side gate for a static site. For real access control, put the site behind
your host's auth (e.g. Vercel password protection, Cloudflare Access) or add a server route.

## Data
All meetings live in `lib/meetings.json` (one object per recording: date, status A/N/I/F,
team, client attendees, summary, needs, outcome, flags, 6 section scores, 11-step checklist
string, coaching notes). Add December's calls there and the dashboard, filters and calendar
pick them up automatically.

## Brand
Colours in `tailwind.config.ts`: abyss #03202E, brand #063F5A, ocean #0E7692, mint #82C8B5.
Logo (background removed) in `public/logo.png`, icon in `public/mark.png`.
