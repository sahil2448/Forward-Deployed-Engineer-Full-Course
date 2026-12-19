const test = require("node:test");
const assert = require("node:assert/strict");

const DemoApplication = require("../DemoApplication");
const EmbeddingModel = require("../EmbeddingModel");

test("initializes the movie catalog", () => {
  const controller = DemoApplication.main(new EmbeddingModel());
  assert.equal(controller.movieService.moviesEmbedding.length, 30);
});

test("returns the top three search matches", () => {
  const controller = DemoApplication.main(new EmbeddingModel());
  const matches = controller.search("astronaut stranded in space");

  assert.equal(matches.length, 3);
  assert.ok(matches[0].getMatch() >= matches[1].getMatch());
  assert.ok(matches[1].getMatch() >= matches[2].getMatch());
});

test("returns movies similar to a known title", () => {
  const controller = DemoApplication.main(new EmbeddingModel());
  const matches = controller.similarMovies("Interstellar");

  assert.equal(matches.length, 3);
  assert.ok(!matches.some((match) => match.getTitle() === "Interstellar"));
});

test("rejects an unknown movie title", () => {
  const controller = DemoApplication.main(new EmbeddingModel());
  assert.throws(
    () => controller.similarMovies("A Movie That Does Not Exist"),
    /Movie not found/,
  );
});
