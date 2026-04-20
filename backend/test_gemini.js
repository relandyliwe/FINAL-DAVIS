require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    console.log("Listing models...");
    // The correct way in some versions is this
    const result = await genAI.listModels();
    console.log("Available models:", result.models.map(m => m.name));
  } catch (e) {
    console.error("List failed:", e.message);
  }
}

test();
