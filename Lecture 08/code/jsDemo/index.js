const path = require("path");
const express = require("express");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const DemoApplication = require("./src/DemoApplication");
const EmbeddingModel = require("./src/EmbeddingModel");

const app = express();
app.use(express.json());

const controller = DemoApplication.main(new EmbeddingModel());
const publicDirectory = path.join(__dirname, "public");
app.use(express.static(publicDirectory));

app.get("/api/movies", (_req, res) => {
  const movies = controller.movieService.moviesEmbedding.map((movie) => ({
    title: movie.getTitle(),
    description: movie.getDescription(),
  }));
  res.json(movies);
});

app.post("/api/search", (req, res) => {
  const query = typeof req.body.query === "string" ? req.body.query.trim() : "";
  if (!query) {
    return res.status(400).json({ error: "Enter a movie description or theme." });
  }

  return res.json(controller.search(query).map((match) => ({
    title: match.getTitle(),
    description: match.getDescription(),
    score: match.getMatch(),
  })));
});

app.get("/api/similar/:title", (req, res) => {
  try {
    const matches = controller.similarMovies(req.params.title).map((match) => ({
      title: match.getTitle(),
      description: match.getDescription(),
      score: match.getMatch(),
    }));
    return res.json(matches);
  } catch (error) {
    return res.status(404).json({ error: error.message });
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "The movie service could not complete the request." });
});

const port = Number(process.env.PORT || 3000);
if (require.main === module) {
  app.listen(port, "127.0.0.1", () => {
    console.log(`Movie Match Explorer running at http://localhost:${port}`);
  });
}

module.exports = app;
