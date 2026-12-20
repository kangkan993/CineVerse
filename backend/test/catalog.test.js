const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const readCatalog = require("../src/utils/readCatalog");

function fixture(t, rows) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cineverse-"));
    t.after(() => fs.rmSync(dir, { recursive: true }));
    const file = path.join(dir, "movies.csv");
    fs.writeFileSync(file, "id,title,year,language,genres,description\n" + rows);
    return file;
}

const row = '1, Film ,2020,en,Drama|Action,"One, two"\n';
test("reads quoted descriptions and converts metadata", async t => {
    const [movie] = await readCatalog(fixture(t, row));
    assert.equal(movie.description, "One, two");
    assert.equal(movie.title, "Film");
    assert.equal(movie.year, 2020);
    assert.deepEqual(movie.genres, ["Drama", "Action"]);
});

for (const [name, rows, message] of [
    ["duplicate IDs", row + row, /duplicate ID/],
    ["empty file", "", /Empty/],
    ["missing plot", "1,Film,2020,en,Drama,", /missing description/],
    ["bad year", row.replace("2020", "oops"), /invalid year/],
    ["short row", "1,Film", /Row length/]
]) {
    test("rejects " + name, async t => assert.rejects(readCatalog(fixture(t, rows)), message));
}
