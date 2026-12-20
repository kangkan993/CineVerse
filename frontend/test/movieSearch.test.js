import test from "node:test";
import assert from "node:assert/strict";
import { searchMovies, searchError } from "../src/api/movieSearch.js";
import { exploreMovies } from "../src/data/movies.js";

test("preserves search rank, card assets and the six-result cap", async () => {
  const source = exploreMovies.slice(0, 7).reverse();
  const movies = source.map(({ title, year, genre }, i) => ({
    movieId: "test" + i, title, year, genres: [genre], score: 1 - i / 10,
  }));
  const signal = new AbortController().signal;
  const api = { post: async (path, body, options) => {
    assert.equal(path, "/movies/search");
    assert.deepEqual(body, { query: "space", filters: {} });
    assert.equal(options.signal, signal);
    return { data: { movies } };
  }};
  const cards = await searchMovies(api, " space ", "All Genres", signal);
  assert.equal(cards.length, 6);
  cards.forEach((card, i) => {
    assert.equal(card.title, source[i].title);
    assert.equal(card.poster, source[i].poster);
    assert.equal(card.rating, source[i].rating);
    assert.equal(card.score, movies[i].score);
  });
});

test("sends the genre to Atlas before ranking and handles zero matches", async () => {
  const api = { post: async (_, body) => {
    assert.deepEqual(body.filters, { genres: "Drama" });
    return { data: { movies: [] } };
  }};
  assert.deepEqual(await searchMovies(api, "a journey", "Drama"), []);
});

test("handles expired sessions, rate limits and service failures", () => {
  assert.match(searchError({ response: { status: 401 } }), /sign in/);
  assert.match(searchError({ response: { status: 429 } }), /minute/);
  assert.match(searchError(new Error()), /try again/);
});
