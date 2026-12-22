# CineVerse on Vercel

**Deployed to production** · [Open CineVerse](https://cineverse-frontend-rho.vercel.app/) · [Backend health check](https://cineverse-backend-seven.vercel.app/test)

Use two projects connected to the same Git repository. The browser requests
`/api/...` on the frontend domain. Vercel forwards those requests to Express.
The login cookie stays on the frontend host, so use the frontend URL when signing in.
Only Express needs access to MongoDB Atlas, Redis and Gemini.

## 1. Prepare the repository

- Review `git status`, commit the deployment files including both example files
  and the posters, and push the selected branch yourself. Never commit real .env files.
- Use Node.js 24.x for both projects. Both directories contain npm lockfiles.
- Choose a stable production frontend domain. If its final name is unknown, use the
  planned HTTPS origin for the backend, then correct it and redeploy the backend
  after Vercel assigns the frontend domain. Do not use a wildcard.
- Confirm that your existing Atlas and Redis network access policies permit the
  backend's outbound traffic. A laptop IP entry alone does not cover Vercel.
  Check provider-supported restricted networking options and costs before enabling
  any paid features. Do not open the database to all IPs just to fix a timeout.

## 2. Import the backend first

In Vercel, import the repository with root directory `backend`. Use Express
auto-detection and default build and output settings. Leave the install command
at its default. Do not use `npm start` as the build command. Vercel invokes the
exported Express app. The listening port is for local development only.

Add these variables to the backend Production environment before deploying.

| Name | Value |
| --- | --- |
| FRONTEND_ORIGIN | Exact frontend origin, e.g. https://cineverse-frontend-rho.vercel.app without a trailing slash |
| DB_CONNECTION_STRING | Existing Atlas URI including the correct database name |
| JWT_KEY | A long random production signing secret, separate from local development |
| REDIS_URL | Redis provider connection URL including username, password, host and port. Prefer a TLS-enabled endpoint using rediss:// |
| GEMINI_API_KEY | Your Gemini API key |
| EMBEDDING_MODEL | gemini-embedding-2 |
| EMBEDDING_DIMENSIONS | 768 |

Use the provider's connection string. Percent-encode reserved characters in the
password if composing a URL manually. The legacy local REDIS_PASSWORD setting
alone is insufficient on Vercel. Keep secrets out of frontend variables and logs.

Deploy and copy the stable backend HTTPS origin. Open its `/test` route to
check Express. This route does not verify the databases. The production API
must be reachable by the frontend proxy without a Vercel login screen. Keep
application authentication enabled. Avoid linking preview builds to production secrets.

## 3. Import the frontend

Import the same repository again with root directory `frontend` and Vite preset.
Use `npm run build` and output directory `dist`. The production frontend defaults to
`/api` when `VITE_API_URL` is unset. Leave it unset for this deployment.

Deploy. Check that the assigned frontend origin exactly matches FRONTEND_ORIGIN
on the backend. Redeploy the affected project after changing any variable.
The frontend uses the public backend domain in `frontend/vercel.json`. Update it and the routing test if the domain changes. The API rewrite
must precede the React fallback so API replies are never replaced by index.html.
Use a separate pair of origins and credentials for previews if needed.

## 4. Check the deployed site

1. In a private window visit the frontend URL plus `/api/user/session`.
   Expect 401 before login. HTML or a redirect to Vercel login suggests a
   rewrite or deployment protection problem.
2. Sign in with a test account through the frontend. Refresh the page and verify
   the session still works. Check the token cookie for HttpOnly, Secure and SameSite=Lax.
   The session lasts one hour. A 403 suggests the frontend origin is wrong.
3. Open Explore, confirm 150 cards, open `/movie/cv020` and refresh directly.
   Check the poster and movie information. A 503 on login suggests Atlas or Redis
   connectivity problems. Inspect backend runtime logs without sharing secrets.
4. Search for “emotional science fiction about space exploration”. Expect up to
   six ranked movies. This uses Gemini quota. Check the Gemini key, quota and
   Atlas vector index if search alone fails. Return from details and check the results.
5. Test logout through the existing API or UI if available. The session endpoint
   should return 401 after logout.

Reuse the existing Atlas database. No import or embedding job runs during deployment.
For read-only catalog and index checks, run `npm run catalog:verify` and
`npm run vector:verify` from backend with the correct local credentials.

## Local development

Keep existing `backend/src/.env` and `frontend/.env` files. On a fresh clone,
copy the matching .env.example files to those paths and fill in the local values.
Leave VERCEL unset and use development mode. Local Redis still accepts the
existing REDIS_PASSWORD, or set REDIS_URL to override it.

In two terminals from the repository root, run the following commands.
Use npm ci on initial setup or when lockfiles change.

```sh
cd backend
npm ci
npm start
```

```sh
cd frontend
npm ci
npm run dev
```

Use http://localhost:5173 or http://localhost:5174 and the backend at
http://localhost:5001. Run `node --test test/*.test.js` in each directory
and `npm run build` in frontend. Vite preview can check React deep links locally.
The external API rewrite itself needs Vercel to run.

## References

- [Vercel Express deployment](https://vercel.com/docs/frameworks/backend/express)
- [Vite deployment](https://vercel.com/docs/frameworks/frontend/vite)
- [External rewrites](https://vercel.com/docs/routing/rewrites)
- [Outbound IPs](https://vercel.com/docs/networking/static-ips)
