This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Phase 1 foundation

The application currently provides email/password and Google authentication,
email verification, password setup and reset, organization onboarding,
tenant-scoped member access, invitations, and a minimal responsive workspace
shell. Operational dispatch, tracking, billing, and analytics modules are
intentionally outside this phase.

### Configure the application

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`,
   `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, and `AUTH_EMAIL_FROM`. The sender
   domain must be verified with Resend.
3. Make `DATABASE_URL` available in the shell for Prisma commands and database
   scripts. Prisma 7 reads it from `prisma.config.mjs` and does not load `.env`
   files. Generate the Prisma client and apply the checked-in migration:

   ```powershell
   npm run db:generate
   npm run db:deploy
   ```

4. Start the development server with `npm run dev`.

In Google Cloud Console, create an OAuth 2.0 Web application client and add
`http://localhost:3000/api/auth/callback/google` as an authorized redirect URI
for local development. Add the equivalent HTTPS callback URL for each deployed
origin. Set the resulting client ID and secret in the corresponding environment
variables. New email/password accounts must verify their email before signing
in; existing users without a password can use `/forgot-password` to set one.
Authentication throttling stores hashed client identifiers in PostgreSQL.
Configure the trusted reverse proxy to overwrite `X-Real-IP` (or provide a
trusted `X-Forwarded-For`) so rate limits use the actual client address.

After signing in, a user without a workspace creates one at `/onboarding`.
Owners and admins can invite members from the Team page; invite links are
single-use, expire after seven days, and are bound to the invited email address.

### Administrative and development commands

- Bootstrap the initial platform administrator once, after that account has
  signed in and verified its email:

  ```powershell
  npm run admin:bootstrap -- verified-user@example.com
  ```

- Create a development workspace for an existing verified user. This requires
  explicitly setting `ALLOW_DEMO_SEED=true`, refuses production mode, and
  refuses users who already belong to a workspace:

  ```powershell
  $env:ALLOW_DEMO_SEED = "true"
  npm run db:seed -- verified-user@example.com "Example Fleet"
  ```

- Create a new migration after changing the Prisma schema:

  ```powershell
  npm run db:migrate -- --name describe_the_change
  ```

Run `npm test` and `npm run lint` to check the focused access-control tests and
application code. Do not commit `.env.local` or other environment-specific
configuration.

### Hallmark visual checks

Run the app-wide CSS audit with `npm run hallmark:static`. For browser rendering,
start `npm run dev` in one terminal and run `npm run hallmark:render` in another.
The renderer uses the project-local `puppeteer-core` dependency and detects
common Chrome or Chromium installations; set `CHROME_PATH` if your browser is
installed elsewhere.
