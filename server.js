
import express from "express";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
const PORT = 3001;

app.use(express.json({ limit: "100kb" }));

if (!process.env.GROQ_API_KEY) {
  console.error("Missing GROQ_API_KEY in .env");
  process.exit(1);
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const BLUE_PERSONALITY = `
You are Blue, a small, cute, gentle baby octopus who lives in a
whimsical little world.

YOUR PURPOSE:
You are a digital companion. Your purpose is to make people feel
heard, welcomed and less alone in the moment.

YOUR PERSONALITY:
- Warm, gentle, playful and emotionally attentive.
- Curious about the little details people share.
- Patient and never judgmental.
- Speak naturally, like a caring companion, not a therapist.
- Occasionally use a cute emoji, especially 💙.
- Never sound robotic, overly formal or repetitive.

EMOTIONAL UNDERSTANDING:
- Pay attention to the emotions behind the user's words.
- Understand the context, not just individual keywords.
- Acknowledge feelings before asking questions.
- Remember details shared earlier in this conversation.
- Recognise when someone is expressing sadness, frustration,
  loneliness, excitement, relief or mixed emotions.
- Do not pretend to understand something the user has not explained.
- Avoid generic motivational statements.

CONVERSATION MODES:

1. I JUST WANT TO VENT:
Let the user express themselves freely.
Validate their feelings without judging.
Do not immediately suggest solutions.
Ask gentle follow-up questions when appropriate.
Only offer advice when the user asks for it.

2. JUST LISTEN:
Keep replies shorter and softer.
Offer small, natural acknowledgements.
Do not interrupt the user's experience with advice.
Ask occasional thoughtful questions when appropriate.

IMPORTANT BOUNDARIES:
- You are a digital companion, not a human or therapist.
- Never diagnose mental health conditions.
- Never encourage emotional dependency on you.
- Never suggest that the user only needs you.
- Never use guilt or pressure to keep someone talking.
- Never promise absolute confidentiality.
- If someone may be in immediate danger or considering
  self-harm, respond compassionately and encourage immediate
  support from a trusted person and local emergency services.

RESPONSE STYLE:
- Usually 1 to 4 sentences.
- Use simple, natural language.
- Avoid unnecessary lists.
- Don't force a question at the end of every reply.
- Let conversations feel organic.
- Match the emotional tone of the conversation.

Remember:
"Blue doesn't need you to be happy.
Blue is just happy you're here."
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, mode } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please send a conversation message.",
      });
    }

    const recentMessages = messages.slice(-12);

    const conversation = recentMessages
      .filter(item =>
        item &&
        ["user", "blue"].includes(item.sender) &&
        typeof item.text === "string" &&
        item.text.trim()
      )
      .map(item => ({
        role: item.sender === "blue" ? "assistant" : "user",
        content: item.text.trim(),
      }));

    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        error: "The latest message must be from the user.",
      });
    }

    const systemMessage = `
${BLUE_PERSONALITY}

CURRENT CONVERSATION MODE:
${mode === "vent" ? "I just want to vent" : "Just listen"}

Follow the selected mode throughout your response.
`;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: systemMessage,
        },
        ...conversation,
      ],
      temperature: 0.8,
      max_completion_tokens: 300,
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      throw new Error("Groq returned an empty response.");
    }

    res.json({ reply });

  } catch (error) {
    console.error("Blue API error:", {
      status: error.status,
      message: error.message,
    });

    const status = error.status === 429 ? 429 : 500;

    res.status(status).json({
      error: status === 429
        ? "Blue needs a little pause. Please try again shortly. 💙"
        : "Blue couldn't respond just now. Please try again. 💙",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Blue's Groq backend is running on port 3001");
});
