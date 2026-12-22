# CineVerse

[Open CineVerse](https://cineverse-frontend-rho.vercel.app/) · [Deployment and local setup](DEPLOYMENT.md)

CineVerse is a movie recommendation website deployed on Vercel. Search 150 films by title or describe a story, mood or theme to find up to six matches.

## Try it

1. Create an account and sign in.
2. Open **Explore** and try “an astronaut trying to survive far from home”.
3. Narrow the results by genre, open a film for details or save it to **Favorites**. Favorites stay in the current browser.

## How search works

The React frontend sends requests to `/api`. Vercel forwards them to the Express backend. Gemini converts a description into an embedding, and MongoDB Atlas Vector Search ranks eligible films by similarity. Redis handles search limits and session revocation.

## Production

| Service | Link |
| --- | --- |
| React and Vite frontend | [Launch the website](https://cineverse-frontend-rho.vercel.app/) |
| Express backend | [Check API health](https://cineverse-backend-seven.vercel.app/test) |

The health endpoint checks Express only. See the [verification steps](DEPLOYMENT.md#4-check-the-deployed-site) for sign-in, search and logout.
