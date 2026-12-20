# Movie catalog

Run these commands from the backend directory after installing dependencies.

- `npm run catalog:preview` validates the entire CSV and prints the first movie's embedding text offline.
- `npm run test:catalog` runs the offline tests. For the integration test, set CATALOG_TEST_PORT to a local test mongod port. The test creates and removes its own randomly named database.
- `npm run catalog:import` writes metadata to the movies collection using DB_CONNECTION_STRING from the environment or src/.env. Check the target database first. The command creates a unique movieId index. It never runs at server startup.

Both preview and import accept a custom file, for example `npm run catalog:preview -- ./src/data/movies.csv`.
Use the sample CSV header. The keywords and themes columns are optional. Separate multiple genres, keywords or themes with | and quote descriptions containing commas.

Keep id stable across edits. The importer validates all rows before connecting and upserts by movieId. Repeating a run updates matching records and timestamps. Removing a CSV row leaves its database record intact. If a database write partially fails, rerun after fixing the cause.

The textHash identifies the current embeddingText. Year and language stay separate for filtering. A future embedding job should record which hash and model produced each stored vector. No embedding service is called here.

## Phase 4 — Gemini Embedding 2

Use Node.js 24 as tested. Add the variables from src/.env.example to src/.env without replacing existing database settings. Only GEMINI_API_KEY is required. The default is gemini-embedding-2 with 768 dimensions. Keep credentials on the backend.

- `npm run test:embedding` runs offline with simulated responses.
- `npm run embedding:check` sends the first two prepared movie descriptions and one example search query to Google. This consumes quota. It prints dimensions and never connects to MongoDB.

Create one service instance per process with `require("./services/embeddingService")()` from src. Use embedMovie(movie), embedMovies(movies) or embedQuery(text). Pass prepared catalog records. Each result contains vector, model, dimensions and generatedAt. Batch output follows input order. Documents use title and text, while queries use Google's search result task prefix.

The client batches up to ten movies, spaces calls based on input count and UTF-8 byte length, and retries transient failures up to twice. This is approximate local pacing, not a project-wide token or daily quota counter. Longer Retry-After values over one minute fail immediately for later retry.

## Phase 5 — Store and verify embeddings

Run `npm run catalog:verify` to read the configured database and validate each catalog ID, title, source text, hashes, model, timestamp and vector. No Gemini requests or database writes occur during verification. Use the same environment configuration as ingestion.

Run `npm run catalog:embed -- 150` to explicitly process the 150-row catalog. The number must match the CSV size. Confirm the target DB_CONNECTION_STRING before running. Only new or stale inputs go to Gemini. A valid embedding is reused when the text hash, model and dimensions match. Metadata changes such as year are saved separately. Batches of up to ten movies are upserted by movieId. Rerun after partial failure. Removing a CSV row does not delete a record. If retrieval formatting changes, update the hash format before re-ingesting.

In Compass, refresh the connection and open CineVerse → movies → Documents. Filter with `{ "movieId": "cv001" }` and expand embedding. Each document stores embeddingModel, embeddingDimensions, embeddingGeneratedAt and embeddingTextHash alongside the vector. The vector is excluded by default from Mongoose reads. Atlas Vector Search index creation is a separate step.

Run `npm run test:ingestion` for offline restart and reuse tests.

## Phase 6 — Atlas Vector Search

The movies collection uses the Atlas vectorSearch index movie_embedding_cosine_768 on embedding (768 dimensions, cosine). This is a search index, separate from the unique movieId database index. The vector field and filter definitions live in src/config/movieVectorIndex.js.

- Run `npm run vector:verify` to inspect the index and run two searches using the stored cv001 vector. This reads Atlas without calling Gemini. The smoke test expects the initial catalog, including at least six movies and another English Sci-Fi movie from 1990 onward.
- Run `npm run test:vector` for offline pipeline tests.
- On a fresh database after ingestion, run `npm run vector:setup` with index management privileges. This creates the named index only if missing and waits about five minutes for readiness. It never drops or replaces indexes. For manual setup choose Atlas Search & Vector Search, create a Vector Search index on CineVerse.movies with that name, and paste the definition printed from backend by `node -p 'JSON.stringify(require("./src/config/movieVectorIndex").index.definition)'`.

Use searchMovies({ queryVector, filters, limit, numCandidates, excludeIds }) from src/services/vectorSearch.js. Supply a Gemini Embedding 2 vector. Optional filters are genres (one exact genre), language, minYear and maxYear (inclusive). Exclusions use CSV movieId strings. Atlas selects up to 120 approximate candidates by default and returns the six highest-scoring matches. Scores are ranking signals, not probabilities. Only projected movie metadata and scores leave the service.

## Phase 7 — Semantic movie search

Restart the backend with npm start. In Postman, sign in through POST /api/user/login and keep the session cookie on the same host. Send POST /api/movies/search with Content-Type application/json.

```json
{
  "query": "A father travels through space to save his family",
  "filters": { "language": "en", "genres": "Sci-Fi", "minYear": 1990, "maxYear": 2025 }
}
```

Only query is required (1–500 normalized characters, including a letter or number). Filters are optional. Use exact genre labels and language codes. Common English phrases such as “Korean thrillers released after 2020” infer language and release-year constraints. These rules are limited. Explicit filters take precedence for the corresponding fields.

The backend embeds the query once using Gemini Embedding 2 and searches Atlas with a 768-dimensional vector. The response includes movies, count and applied filters. Scores are descending. Zero eligible movies returns HTTP 200 with an empty movies array. Without filters, nearest neighbors can include weak matches. No score cutoff has been calibrated.

Invalid input returns 400, missing authentication 401, more than ten valid searches per signed-in user in a 60-second Redis window 429, and unavailable dependencies 503. The user limit is separate from Gemini's project quota.

- npm run test:search runs local HTTP tests with simulated successful authentication and search dependencies.
- npm run search:check uses three Gemini queries and live Atlas reads. It expects six ranked results per example, with Interstellar, Titanic and The Conjuring respectively in the first three. It tests retrieval independently of login and Redis.

## Catalog expansion and attribution

The 150-title catalog uses stable IDs cv001–cv150. The first 12 retain their original plot text and vectors. The additional 138 records use film facts and adapted plot excerpts from English Wikipedia contributors. Each sourceUrl links to the corresponding article and its history. Plot text from those sources is excerpted, cleaned and distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve these links and license notices when redistributing it. This license does not cover the movie posters.

Release dates use a listed release (sometimes a festival premiere). Language is a primary language for filtering. Genres and keywords are derived from the source text. Ratings are the original app ratings where available, otherwise a snapshot of Rotten Tomatoes average critic scores reported in the linked articles. Missing values display as a dash. Posters are remote references, subject to availability and separate rights. Confirm usage rights or replace them with your licensed assets before publication.

GET /api/movies uses the existing session middleware and returns lightweight card fields. GET /api/movies/:id returns details. Explore loads the catalog and lazy-loads poster images. Run npm run catalog:verify to check the existing vectors without making Gemini calls.
