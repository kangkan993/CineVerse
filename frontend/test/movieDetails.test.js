import test from "node:test";
import assert from "node:assert/strict";
import { exploreMovies, findMovie, movieKey, recommendedMovies } from "../src/data/movies.js";

test("detail URLs and legacy links resolve the same 12 database IDs", () => {
  for (const [i, movie] of exploreMovies.slice(0, 12).entries()) {
    const id = "cv" + String(i + 1).padStart(3, "0");
    assert.equal(findMovie(movieKey(movie)).movieId, id);
    assert.equal(findMovie(id).title, movie.title);
    assert.equal(findMovie(String(movie.id)).movieId, id);
  }
  assert.equal(findMovie(movieKey(recommendedMovies[0])).movieId, "cv002");
  assert.equal(findMovie(movieKey(exploreMovies[12])).movieId, undefined);
});
