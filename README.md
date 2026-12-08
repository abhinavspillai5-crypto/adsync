# ADSYNC — clickable prototype

Built from the Figma page "claude b2b". This repository holds **Release 1: splash and onboarding**.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/
```

Each screen can be linked directly: `#welcome`, `#account`, `#workspace`, `#preferences`, `#team`, `#review`, `#ready`.
Opening the page with no hash plays the splash.

## Project structure

```
public/assets/          SVGs exported from Figma (glows, waves, stars, logo, icons, toggles, confetti)
src/styles/tokens.css   design tokens (ink, mute, field, line, violet, gradients, radii, font)
src/styles/app.css      layout and components; desktop 1440 → tablet → 390 mobile
src/components/         Backdrop (scaled Figma frame), OnboardingCard (shared step shell), ui (Field, ChipGroup, Switch…)
src/screens/            Splash, Welcome, StepAccount … StepReview, Ready
src/data.js             options, validation, password strength
src/App.jsx             hash routing, draft saved to localStorage (never passwords), Start over dialog, toasts
```

## Step-by-step build plan

### Release 0: foundations (done)
1. Audit the Figma page and list its sections: splash, onboarding final 1–7, dashboard empty/working, pages, mobile, hero.
2. Pull design context and assets with the Figma MCP, export every SVG and store it locally.
3. Turn the Figma variables into CSS tokens (`adsync/ink`, `mute`, `hint`, `field`, `line`) and add the brand gradients.
4. Build the shared shell: a scaled 1440×1024 backdrop, the card with header and Start over, progress, the form panel and the action bar.

### Release 1: splash + onboarding (done, this build)
5. Splash: Figma "onboarding splash" (node 1246:5662), three frames played in order with their Figma motion timelines (logo assembles 5.2s, tile + wordmark 5.6s, wordmark alone 4.1s), then Welcome. It can be skipped by click, key press or the Skip button. Under reduced motion it shows the tile + wordmark frame still for about a second.
6. Welcome (onboarding 1): the connected-workspace hub, with Get Started and Sign In.
7. Steps 1–5:
   - Account: inline validation, a password strength meter and the job role.
   - Workspace: agency size, services (multi-select), region auto-detected from the time zone.
   - Preferences: three accordions with toggles and selects.
   - Invite team: email, share link or CSV import, plus a removable list.
   - Review: live summary of what was entered, Edit links back to each step, and a launch button that is blocked until required steps are done.
8. Ready (onboarding 7): confetti, next-step cards and Go to dashboard. These currently show a "release 2" toast.
9. Accessibility: labelled controls, `aria-invalid` with error text, focus moves to the first error and to each new screen's heading, switches use `role=switch`, status is never shown by colour alone, and touch targets are 44px.
10. Responsive: the layout is two columns on desktop and stacks below 1000px. The phone order is progress → title → form → actions.

### Release 2: workspace home
11. Build the Empty dashboard (section "dashboard empty") as the destination of "Go to dashboard".
12. Build the Agency Operations Dashboard (section "dashboard working"): KPI tiles, pending approvals, schedule, workload.
13. Add the sidebar navigation from the PRD's information architecture: Dashboard, Clients, Projects, Tasks, Content & Campaigns, Approvals, Team, Reports, Finance, Assets, Settings.
14. Design and build Sign in, Forgot password and Verify email. These are in the user flow but not yet in Figma.

### Release 3: core P0 workflow
15. Clients: list and profile (PRD FR-05 to FR-08).
16. Projects: the Empty/New project frame, a create-project wizard and Campaign detail (FR-09 to FR-12).
17. Tasks: the Tasks frame, with task details, assignment and status (FR-13 to FR-17).
18. Approvals: quality-check queue, client review, revisions and history (FR-18 to FR-23).

### Release 4: visibility
19. Calendar month, week and day (frames "calendar month", "calendar week" and "calendar day").
20. Team workload, notifications and assets.

### Release 5: mobile + launch polish
21. Mobile app screens (section "moblie ui", 7 frames) and the final mobile onboarding (the current reference set is marked "not final").
22. Hero / marketing page (section "herosection").
23. Usability test of onboarding and create-project with 3–5 agency staff, then iterate.
24. Write the case study: problem → research → IA → flows → UI → prototype → learnings.

## Motion (onboarding only)
Inspired by the reference video. It only adds motion; nothing in the layout, copy or styling changes.
- `src/styles/motion.css` holds every animation, inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion on, the onboarding renders pixel-for-pixel the same as before.
- `src/motion.js` runs the transitions:
  - **Leaving a step:** the content fades out and slides about 24px (`body[data-phase="leave"]`), then the next step mounts.
  - **Entering a step**, staggered: heading (blur-in reveal) and description → fields and cards → supporting content → navigation.
- `src/components/Ambient.jsx` adds slow radial light and floating particles behind the card, using the brand violet, pink and blue tokens.
- **Selection:** chips and tabs glow violet, scale up slightly and get a light sweep. Focused fields and the panel glow softly. Switches squish when toggled.
- **Progress:** only the bars that change fill or empty, and the current bar shimmers.
- **Buttons:** soft hover glow and press feedback.
- **Ready screen:** the badge gets a blur-in, a breathing halo, a slowly rotating ring and a check reveal. The confetti drifts in gently.

## Notes for the Figma file
- Copy fixes made in code: "Send  Invitaions" → "Send invitations", "Account  Manager" → "Account Manager", and "Agency Operation Manager" → "Agency Operations Manager" (to match the Review screen and the PRD).
- Progress on the Review step: Figma shows 4 of 5 bars filled on step 5, but the code fills 5 of 5.
- Selected states for chips, size options and services aren't in Figma. They use the "Invite by email" selected style (pink→lavender fill with a violet border).
- Notification and Dashboard preference contents aren't designed, so they are filled with plausible defaults.
- The "onboarding" section has 13 earlier frames (onboarding 11–22). This build follows "onboarding final" 1–7.
- **Fonts:** Urbanist (open-source, OFL), self-hosted from `public/fonts/` as two variable `.woff2` files (latin + latin-ext, which carries the ₹ sign) covering weights 300–700. Nothing is read from the visitor's installed fonts or from Google, so the type is identical on every device, Macs included. The Figma frames use Gilroy; Urbanist is the closest free match. To switch to licensed Gilroy, add its `.woff2` files and point `src/styles/fonts.css` and `--font` at them.
- **Colors:** `src/styles/tokens.css` uses the exact Figma values. Each gradient is converted from its Figma paint (gradientTransform and stops) at the element's Figma size, so angles and stop positions match the canvas.
- **Design system in Figma:** the section "ADSYNC design system" (right of "onboarding final") contains:
  - the color variables (ADSYNC Tokens collection, with CSS code syntax)
  - the `ADSYNC/Gradient/*` paint styles and `ADSYNC/*` Gilroy text styles
  - the effect styles
  - the main components: Button, Input, Chip, Toggle, Progress, Segmented control, Accordion, Toggle row, Summary card, Defaults note, Next step card, Empty state, Success badge and Card header

## Dashboard (release 2 preview)

`#dashboard` is the agency workspace from the Figma section "dashboard working" (" dashbord home", 1246:2696), built as real React components: no screenshots, no Tailwind.

- `src/screens/Dashboard.jsx`: sidebar, top bar and the responsive shell.
- `src/screens/dashboard/Content.jsx`: the content frame, converted from the Figma code with each card's exact geometry.
- `public/assets/dash/`: the icons, avatars and vector shapes downloaded from Figma.
- Layout: ≥1200px is the 1440 frame, with the content fitted to the column using CSS zoom. From 760 to 1199px the sidebar becomes a drawer. Below 760px the sections stack and card rows scroll sideways.
- Figma's brand gradients ignore their white stop; the code uses the corrected stops (`-13%, 55%, 144%`) so pills, tiles and progress bars match the frame.

**Ready → dashboard handoff** (timeline in `src/motion.js`, styles in `motion.css` and `dashboard.css`):

| Time | What happens |
| --- | --- |
| 0–300ms | The button presses in, its glow grows and a spinner replaces the arrow |
| 300ms → | The check pulses, the action cards rise away in turn, and the text and particles fade |
| 480–1040ms | A pastel-rimmed white iris opens from the button and fills the screen while the Ready card pushes in |
| 1060ms | The dashboard mounts under the iris, which dissolves over 440ms |
| ~1.2–2.6s | Staged reveal: the frame settles from a slight zoom, then sidebar, top bar, hero, KPIs, campaigns, tasks, schedule and workload |

The handoff can only start once, and the overlay blocks clicks until the reveal begins. With reduced motion the button goes straight to the dashboard.

## Public demo

Anyone with the link can explore the dashboard with sample data. There is no sign-up, approval, invitation or waiting screen.

- **Production URL:** https://adsync-flax.vercel.app. Share `https://adsync-flax.vercel.app/#dashboard` to skip onboarding and open the dashboard. The **Sign In** button on the welcome screen opens it too.
- **Deep links:** every page has its own link, for example `#dashboard/clients/monsoon`, `#dashboard/tasks`, `#dashboard/approvals` or `#dashboard/advertising/c-monsoon-ig`.
- **Data:** all sample data is fictional and lives in `src/demo/data.js`. Changes visitors make are kept in React state only (`src/demo/store.jsx`) and are lost on reload or "Reset demo". These include approving, moving tasks, adding a project and filters. Nothing is written to a server or database.
- **No secrets:** the app is a static Vite build with no backend, API calls, environment variables or keys. Passwords typed during onboarding are never stored. Only the onboarding draft (name, workspace, preferences) goes to `localStorage`, on the visitor's own device.
- **Protected actions:** these are disabled in the demo and only show a notice:
  - sending invitations, publishing, exporting or sending reports, and sending invoice reminders
  - payments, role management and deleting the workspace

### Hosting settings (Vercel)

The "request access" screen came from Vercel, not from the app. Under **Project → Settings → Deployment Protection**, *Vercel Authentication* was set to **All Deployments except Custom Domains**, which put a Vercel login in front of every `*.vercel.app` URL, production included.

To make the demo public, set Vercel Authentication to **Only Preview Deployments** (this is now set), or turn it off. Production URLs then load for anyone, while preview builds stay private to the team. *Password Protection* and *Trusted IPs* must stay off for production. Changing application code cannot remove this restriction.

To deploy: push to `main`, and Vercel builds and promotes it to production. You can also run `vercel --prod` from the repo root.

## Google & Apple sign-in
The Account step has **Continue with Google** and **Continue with Apple**. ADSYNC has no auth backend yet, so these use each provider's own browser SDK (popup flow, `src/auth/social.js`).
- **Not configured:** the buttons stay visible but say so when clicked, and email + password sign-up is used instead.
- **Configured:** a successful sign-in prefills name and email and replaces the password fields. The user then continues through the normal steps. Cancelled or blocked popups, failures, and an email that differs from one already typed are each handled with a clear message.

Setup (copy `.env.example` to `.env.local` for development; in Vercel, add the same variables under Project → Settings → Environment Variables and redeploy):

| Variable | Where it comes from |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Google Cloud console → APIs & Services → Credentials → OAuth client ID (type *Web application*). Add every site origin (e.g. `https://adsync-flax.vercel.app`, `http://localhost:5173`) under **Authorized JavaScript origins**. Configure the OAuth consent screen with the `openid`, `email` and `profile` scopes. |
| `VITE_APPLE_CLIENT_ID` | Apple Developer → Certificates, IDs & Profiles → Identifiers → a **Services ID** with *Sign in with Apple* enabled (requires a paid developer account and a primary App ID). |
| `VITE_APPLE_REDIRECT_URI` | The **Return URL** registered on that Services ID, on the site's own domain (e.g. `https://adsync-flax.vercel.app/`). Apple also requires the domain to be verified and does not allow `localhost`. |

All three are public identifiers. **No client secret belongs in the front end.** Apple's client secret (a JWT signed with your `.p8` key) and Google's client secret are only needed by a backend.

Before ADSYNC creates real accounts from these sign-ins, a backend must verify the provider token. For Google, check the access token or ID token with Google. For Apple, check the `id_token` signature against Apple's public keys and confirm its `aud` matches your Services ID. Until then, the profile is used only to prefill onboarding. Tokens are never stored; the saved draft keeps only which provider was used.

## Accounts with Supabase
With Supabase connected, onboarding creates a real account. Users sign up with email + password, or with Google or Apple through Supabase Auth. **Launch my workspace** saves the account, workspace, preferences and team invites to the database, and **Sign In** on the welcome screen brings a returning user back to their saved setup. Row-level security means each user can read and change only their own rows. The public demo dashboard still shows fictional sample data.

Until both variables below are set, the site works exactly as the demo always has: nothing leaves the browser, and the Supabase library is never downloaded.

### Setup (about 10 minutes)
1. **Create the tables.** In the Supabase dashboard open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. It creates `profiles`, `workspaces` and `workspace_invites` with row-level security, a trigger that makes a profile for each new user, and the `save_onboarding` function used at launch. It is safe to run again.
2. **Set the site URL.** Under **Authentication → URL Configuration**, set **Site URL** to `https://adsync-flax.vercel.app`. Add these **Redirect URLs**: `https://adsync-flax.vercel.app` and, for local work, `http://localhost:5173`.
3. **Email sign-up.** Email is on by default. If **Confirm email** is on (recommended), new users must open the link in their inbox before they can sign in, and the app tells them so. Supabase's built-in mailer has a low hourly limit, so add your own SMTP under **Authentication → Emails** before real traffic.
4. **Google and Apple (optional).** Under **Authentication → Sign In / Providers**, enable **Google** and/or **Apple** and paste the client ID and secret from Google Cloud or Apple Developer. Those secrets live only in Supabase. For each provider, register the callback URL that Supabase shows (`https://<project-ref>.supabase.co/auth/v1/callback`). If a provider isn't enabled, its button says so and email still works.
5. **Add the keys to Vercel.** From **Project Settings → API** (or **Connect**), copy the **Project URL** and the **anon / publishable** key. In Vercel → Project → Settings → Environment Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production (and Preview if you want), then redeploy. For local work, put the same two in `.env.local`.

**Never use the `service_role` / secret key in this app.** It bypasses row-level security and would give any visitor full access to the database.

### What is stored
| Table | Contents |
|---|---|
| `profiles` | Name and job role. Linked one-to-one to the Supabase Auth user. |
| `workspaces` | One per user: name, website, size, services, region (country, time zone, currency), preferences as JSON, and when it was launched. |
| `workspace_invites` | Teammate emails and roles. These are saved only: ADSYNC doesn't email anyone yet, so Ready says "saved", not "sent". |

Passwords go only to Supabase Auth, never into the database tables or the browser's saved draft. **Start over** also signs the user out on that device, but data already launched stays in their account.

When Supabase is connected, the Google/Apple buttons use Supabase instead of the popup SDKs described above, and the `VITE_GOOGLE_*` / `VITE_APPLE_*` variables are not needed.
