# Bachelor Party 2027 — planning site

A password-protected site with an overview page and one page for each of the seven trip options.

## Run it locally

```bash
npm install
cp .env.example .env        # then edit .env
npm run dev                 # http://localhost:3000
```

Required environment variables (the server refuses to start without them):

| Variable | What it is |
| --- | --- |
| `SITE_PASSWORD` | The one password the group types to get in |
| `SESSION_SECRET` | 32+ random characters used to sign the login cookie. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Optional: `PORT` (default 3000), `NODE_ENV=production` (secure cookies, cached content), `TRUST_PROXY=1` when behind a proxy or load balancer (needed for correct login rate-limiting per visitor on most hosts).

On a host, set these in the host's environment settings and run `npm install && npm start`. Serve it over HTTPS.

Changing `SESSION_SECRET` logs everyone out. Changing `SITE_PASSWORD` only affects new logins, so rotate both if you want to cut off existing sessions.

## Edit the content

- `data/trips.json` — the seven trips: costs, activities, places to stay (with links), sample weekend, watch-outs, sources.
- `data/site.json` — overview text, crew table, open questions, next steps, sources.

In development, refresh the page to see edits. In production, restart the server.

## Photos

Each page uses original illustrated artwork by default. To use a real photo, drop a file named `<slug>-hero.jpg` (or `.jpeg`, `.webp`, `.png`) into `public/images/`, e.g. `public/images/nashville-hero.jpg`. Slugs: `catskills-cabin`, `montreal-weekend`, `nashville`, `puerto-vallarta-hotels`, `costa-rica`, `puerto-vallarta-villa`, `cabo-villa`. Aim for about 1600×800. Photos are only served to logged-in visitors.

## Security notes

- Login sets a signed, HttpOnly, SameSite=Lax cookie that expires after 14 days; every page except the login screen requires it.
- Failed logins are throttled to 5 per IP per 15 minutes (in memory, so it resets on restart).
- This is a shared-password gate suited to a private group, not per-user accounts.
