const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const createEmbeddingService = require("../services/embeddingService");
const { loadMovies } = require("../services/movieCatalog");

async function main() {
    const service = createEmbeddingService();
    const movies = (await loadMovies()).slice(0, 2);
    const documents = await service.embedMovies(movies);
    console.log("Validated movie vectors:", documents.length, documents[0].dimensions, "dimensions");
    const query = await service.embedQuery("A father explores space to find a new home for humanity");
    console.log("Validated query:", query.model, query.dimensions, "dimensions");
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
