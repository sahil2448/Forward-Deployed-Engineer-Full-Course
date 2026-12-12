import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import MeetingDetails from "./MeetingDetails.js";

class MeetingService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL,
    });
  }

  async schedule(message) {
    const today = new Date().toLocaleDateString("en-CA");
    const systemPrompt = `
      You extract meeting information from the user's request.

      Today's date is ${today}.

      Rules:

      - Convert relative dates like today and tomorrow
        into yyyy-mm-dd format.

      - Convert time into 24-hour HH:mm format.

      - If title is missing, create a simple title.

      - If duration is missing, use 30 minutes.

      - Do not invent attendee, date or time.

      - If information is missing, keep it blank.
    `;

    const response = await this.openai.responses.parse({
      model: process.env.OPENAI_MODEL || "google/gemini-2.0-flash-001",
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      text: {
        format: zodTextFormat(MeetingDetails, "meeting_details"),
      },
    });

    return response.output_parsed;
  }
}

export default MeetingService;
