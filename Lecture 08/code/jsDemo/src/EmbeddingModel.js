const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "after",
  "as",
  "at",
  "be",
  "becomes",
  "by",
  "for",
  "from",
  "in",
  "is",
  "of",
  "on",
  "that",
  "the",
  "to",
  "until",
  "with",
]);

class EmbeddingModel {
  constructor(dimensions = 256) {
    this.dimensions = dimensions;
  }

  embed(text) {
    const vector = new Array(this.dimensions).fill(0);
    const tokens = String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter((token) => token && !STOP_WORDS.has(token));

    for (const token of tokens) {
      let hash = 2166136261;
      for (let index = 0; index < token.length; index++) {
        hash ^= token.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
      }

      const position = Math.abs(hash) % this.dimensions;
      const sign = hash % 2 === 0 ? 1 : -1;
      vector[position] += sign * (1 + Math.min(token.length, 8) * 0.08);
    }

    return vector;
  }
}

module.exports = EmbeddingModel;
