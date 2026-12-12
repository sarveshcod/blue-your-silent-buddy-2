import Groq, { toFile } from 'groq-sdk';

// Vercel must not parse the body, because we need the raw audio bytes
export const config = {
  api: { bodyParser: false },
};

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const buffer = await readRawBody(req);

    if (!buffer.length) {
      return res.status(400).json({ error: 'No audio recording was received.' });
    }

    const ext = String(req.query?.ext || 'webm').replace(/[^a-z0-9]/gi, '');
    const type = req.headers['content-type'] || 'audio/webm';

    const file = await toFile(buffer, `recording.${ext}`, { type });

    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      response_format: 'json',
    });

    return res.status(200).json({ text: transcription.text });
  } catch (error) {
    console.error('Transcribe error:', error.message);
    return res.status(500).json({
      error: "Blue couldn't transcribe the recording. Please try again.",
    });
  }
}