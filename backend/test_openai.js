import dotenv from 'dotenv';
dotenv.config();
import OpenAI from 'openai';

async function test() {
  if (!process.env.OPENAI_API_KEY) {
    console.error('Error: OPENAI_API_KEY tidak ditemukan di .env');
    return;
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

  console.log('Testing OpenAI API...');
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Anda adalah AI Data Analyst yang membantu analisis data PlayStation.'
        },
        {
          role: 'user',
          content: 'Halo, siapa kamu?'
        }
      ],
      temperature: 0.7,
      max_tokens: 100
    });

    console.log('✅ OpenAI berhasil!');
    console.log('Response:', response.choices[0].message.content);
  } catch (error) {
    console.error('❌ OpenAI Error:', error.message);
    if (error.status) console.log('Status:', error.status);
  }
}

test();
