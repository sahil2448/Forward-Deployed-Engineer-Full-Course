const form = document.querySelector("#search-form");
const queryInput = document.querySelector("#query");
const submitButton = document.querySelector("#submit-button");
const statusElement = document.querySelector("#status");
const resultsElement = document.querySelector("#results");
const tabs = [...document.querySelectorAll(".tab")];
const titleDatalist = document.querySelector("#movie-titles");

let mode = "search";

function setStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.classList.toggle("error", isError);
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function renderResults(matches) {
  if (!matches.length) {
    resultsElement.innerHTML = '<div class="card"><h2>No matches</h2><p>Try a broader description.</p></div>';
    return;
  }

  resultsElement.innerHTML = matches.map((match) => `
    <article class="card">
      <span class="score">${Math.round(match.score * 100)}% match</span>
      <h2>${escapeHtml(match.title)}</h2>
      <p>${escapeHtml(match.description)}</p>
    </article>
  `).join("");
}

async function loadMovies() {
  const response = await fetch("/api/movies");
  if (!response.ok) throw new Error("Could not load movies.");
  return response.json();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", async () => {
    tabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    mode = tab.dataset.mode;
    queryInput.value = "";
    resultsElement.innerHTML = "";

    if (mode === "search") {
      document.querySelector("label").textContent = "What are you in the mood for?";
      queryInput.placeholder = "Try: astronauts surviving in space";
      queryInput.removeAttribute("list");
      submitButton.textContent = "Discover";
      setStatus("");
    } else {
      document.querySelector("label").textContent = "Choose a movie";
      queryInput.placeholder = "Start typing a title";
      queryInput.setAttribute("list", "movie-titles");
      submitButton.textContent = "Find matches";
      setStatus("Loading movie titles...");
      try {
        const movies = await loadMovies();
        titleDatalist.innerHTML = movies.map((movie) =>
          `<option value="${escapeHtml(movie.title)}"></option>`
        ).join("");
        setStatus(`Available titles: ${movies.map((movie) => movie.title).join(", ")}`);
      } catch (error) {
        setStatus(error.message, true);
      }
    }
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = queryInput.value.trim();
  if (!query) {
    setStatus(mode === "search" ? "Enter a movie description or theme." : "Enter a movie title.", true);
    queryInput.focus();
    return;
  }

  submitButton.disabled = true;
  setStatus("Finding matches...");

  try {
    const url = mode === "search" ? "/api/search" : `/api/similar/${encodeURIComponent(query)}`;
    const options = mode === "search"
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }) }
      : { method: "GET" };
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not find matches.");
    renderResults(data);
    setStatus(`${data.length} matching movies`);
  } catch (error) {
    resultsElement.innerHTML = "";
    setStatus(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});
