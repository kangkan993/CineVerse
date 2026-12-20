# Movie catalog

Run these commands from the backend directory after installing dependencies.

- `npm run catalog:preview` validates the entire CSV and prints the first movie's embedding text offline.
- `npm run test:catalog` runs the offline tests. For the integration test, set CATALOG_TEST_PORT to a local test mongod port. The test creates and removes its own randomly named database.
- `npm run catalog:import` writes metadata to the movies collection using DB_CONNECTION_STRING from the environment or src/.env. Check the target database first. The command creates a unique movieId index. It never runs at server startup.

Both preview and import accept a custom file, for example `npm run catalog:preview -- ./src/data/movies.csv`.
Use the sample CSV header. The keywords and themes columns are optional. Separate multiple genres, keywords or themes with | and quote descriptions containing commas.

Keep id stable across edits. The importer validates all rows before connecting and upserts by movieId. Repeating a run updates matching records and timestamps. Removing a CSV row leaves its database record intact. If a database write partially fails, rerun after fixing the cause.

The textHash identifies the current embeddingText. Year and language stay separate for filtering. A future embedding job should record which hash and model produced each stored vector. No embedding service is called here.
