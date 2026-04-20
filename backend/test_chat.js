import axios from 'axios';

async function testChat() {
  try {
    console.log('Testing chat endpoint...');
    const response = await axios.post('http://localhost:5000/api/chat', {
      message: 'Halo, analisis data untuk saya',
      filters: {}
    }, { timeout: 15000 });

    console.log('\n✅ Chat Response:');
    console.log(response.data.reply);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testChat();
