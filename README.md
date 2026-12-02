# Manazil

Bilingual listings for Kuwait property. A visitor searches in Arabic or English, prices stay stored in Kuwaiti dinars, and an inquiry lands on the assigned agent's desk. Admins moderate every listing and can read every inquiry.

The public site runs without Supabase credentials. The same access rules are written as PostgreSQL Row Level Security in `supabase/migrations`, which is what a reviewer can read and what production enforces.

## Run it locally

```bash
npm install
npm test
npm run dev
```

The dev server listens on port **3847**. Open `/en` or `/ar`. Both locales share the query string, so a filter you set in English is still there after switching to Arabic.

Sign in from the header and continue as Layla Hassan (agent), Omar Al-Mutairi (agent), or Noura Al-Sabah (admin). Layla has a draft in Khaitan that does not appear in the public search. Omar cannot open it. Noura can, and either Layla or Noura can publish it. Hana Al-Kandari's inquiry on the Salmiya apartment is already on Layla's desk. Omar's desk does not show it.

## Search

Filters are a GET form. Governorate, area, property type, purpose (`For sale` / `For rent`), bedrooms, and a minimum and maximum price are written to the URL. Bedroom `5` means five or more.

The price bounds are in the currency selected in the form. The comparison converts that bound back to dinars and tests it against `price_kwd`. Display rates are illustrative and applied only when rendering:

| Stored | Display |
| --- | --- |
| 1 KWD | 3.26 USD |
| 1 KWD | 3.00 EUR |
| 1 KWD | 112 TRY |

Nothing in the filter or the currency switch writes a new price onto the listing.

## Right to left

`src/proxy.ts` sends `/` to `/en` or `/ar` through `next-intl`. The root layout sets `lang` and `dir` from the locale header on the first response. A client navigation does not re-render that root element, so the locale layout sets `dir` on the page shell and a client effect updates `<html>` before the next paint.

Layout uses logical CSS: `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, and `ms-auto`. The filter column is the first grid track, so in Arabic it sits on the right. The mobile filter sheet opens from the start edge: `left` in English, `right` in Arabic. IBM Plex Sans and IBM Plex Sans Arabic follow the same switch.

## Row Level Security

`supabase/migrations/20261202120000_listings_and_leads.sql` is the production policy. The local stand-in mirrors it in `src/lib/access.ts` so the screens can be tried without a database. When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, the server client uses the signed-in Supabase session and these policies are the ones that allow or reject the row.

| Actor | Listings | Inquiries |
| --- | --- | --- |
| Visitor (`anon`) | `SELECT` where `publication = published` | `INSERT` only, and only against a published listing |
| Agent | `SELECT`, `UPDATE`, `DELETE` where `agent_id = auth.uid()` | `SELECT` and `UPDATE` where `agent_id = auth.uid()` |
| Admin | All of the above, for every row | `SELECT` and `UPDATE` for every inquiry |

A trigger rejects an inquiry whose `agent_id` is not the listing's agent, and a second trigger lets an agent change status only (`new`, `contacted`, `viewing_scheduled`, `closed`). Profiles have no update policy, so a signed-in user cannot promote themselves to admin. The service role is used by `npm run seed` and is never exposed as `NEXT_PUBLIC_`.

## Supabase

1. Create a project and run the migration in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the project URL, the anon key, and the service role key.
3. `npm run seed` creates Layla, Omar, and Noura in Auth and upserts their profiles. The default demo password is `manazil-demo-password`.
4. Run `supabase/seed.sql` in the SQL editor to load the bilingual listings and Hana's inquiry.
5. Restart the app. The sign-in page becomes email and password, and drafts disappear for anyone the policies exclude.

## Deploy

The app is a Next.js App Router project and deploys on Vercel with no extra adapter. Set the same environment variables in the project settings. Run the migration and the seed against the hosted database before pointing traffic at it. Leave the Supabase variables empty only for a local demo. A public deployment should use the database policies, not the demo-role buttons.

`SESSION_SECRET` signs the local demo cookie. It is unused once Supabase Auth is configured.

## Layout

```
src/app/[locale]          listings, property page, inquiry, desk, sign-in
src/i18n                  routing, request config, localized navigation
src/lib/access.ts         the same allow/deny rules the SQL policies encode
src/lib/filters.ts        query-string parsing and price conversion
src/lib/repository.ts     local catalog, or Supabase when credentials exist
messages                  English and Arabic UI copy
supabase/migrations       schema, triggers, grants, and RLS
supabase/seed.sql         bilingual sample listings
scripts/seed.mjs          Auth users and profiles
```

Listing copy lives on the row (`title_en`, `title_ar`, and the two descriptions), not in the message catalogs. The catalogs are for chrome: navigation, filters, statuses, and form errors.

## Tests

`npm test` covers display conversion, the URL filters, the visitor/agent/admin matrix, inquiry routing, and the presence of the policy names in the migration.
