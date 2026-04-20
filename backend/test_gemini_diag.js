import dotenv from 'dotenv';
dotenv.config();
import { GoogleGenerativeAI } from '@google/generative-ai';

async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const modelName = 'gemini-2.0-flash';
  console.log(`Testing model: ${modelName}`);
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Hi");
    const response = await result.response;
    console.log("Success:", response.text());
  } catch (error) {
    console.error("Failed:", error.message);
    if (error.status) console.log("Status:", error.status);
  }
}
test();
