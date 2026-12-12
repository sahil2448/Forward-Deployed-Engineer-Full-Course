import OpenAI from "openai";

export function createSummarizeService({
  client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL,
  }),
  model = process.env.OPENAI_MODEL,
} = {}) {
  return {
    async summarize(ticket) {
      const response = await client.responses.create({
        model,
        input: `Summarize this support ticket in 2 lines : \n\n${ticket}`,
        store: false,
      });

      if (!response.output_text) {
        throw new Error("OpenAI returned an empty summary");
      }

      return response.output_text;
    },
  };
}
