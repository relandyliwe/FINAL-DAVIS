import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import { processCSV, getData, getSummary } from './dataProcessor.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize OpenAI
let openaiClient;
if (process.env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
  console.log('OpenAI client initialized');
}

// Initialize Gemini conditionally
let genAI;
let model;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // Using gemini-2.0-flash as confirmed by diagnostic tests
  model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
}

// Ensure CSV is loaded on startup
processCSV().then(() => {
  console.log('Backend ready to serve data.');
}).catch(console.error);

// Helper function to apply filters
function getFilteredData(filters) {
  let data = getData();
  
  if (filters.console && filters.console !== 'All') {
    data = data.filter(d => d.console === filters.console);
  }
  
  // Example year filter based on releaseDate
  if (filters.year && filters.year !== 'All') {
    data = data.filter(d => d.releaseDate && d.releaseDate.startsWith(filters.year));
  }
  
  if (filters.genre && filters.genre !== 'All') {
    data = data.filter(d => d.genres && d.genres.includes(filters.genre));
  }

  // Recalculate summary for filtered
  let totalSales = 0;
  let ratingCount = 0;
  let totalRating = 0;
  
  data.forEach(d => {
    totalSales += d.totalSales;
    if (d.rating !== null) {
      totalRating += d.rating;
      ratingCount += 1;
    }
  });

  const topGames = [...data].sort((a,b) => b.totalSales - a.totalSales).slice(0, 5);

  const summary = {
    totalSales,
    averageSales: data.length > 0 ? (totalSales / data.length).toFixed(2) : 0,
    gamesCount: data.length,
    averageRating: ratingCount > 0 ? (totalRating / ratingCount).toFixed(2) : 0,
    topGames
  };

  return { data, summary };
}

// Endpoints
app.post('/api/data', (req, res) => {
  const filters = req.body.filters || {};
  const { data, summary } = getFilteredData(filters);
  const allData = getData();
  
  // Get all genres for the frontend dropdown
  const allGenresSet = new Set();
  allData.forEach(d => {
    if (d.genres) {
      d.genres.split(',').forEach(g => allGenresSet.add(g.trim()));
    }
  });
  const availableGenres = ['All', ...Array.from(allGenresSet).sort()];
  
  // For charts (Line Chart: Sales over time)
  const salesByYearRaw = {};
  data.forEach(d => {
    if(!d.releaseDate) return;
    const year = d.releaseDate.substring(0, 4);
    if (!salesByYearRaw[year]) salesByYearRaw[year] = 0;
    salesByYearRaw[year] += d.totalSales;
  });
  
  const salesByYear = Object.keys(salesByYearRaw).sort().map(year => ({
    name: year,
    sales: salesByYearRaw[year]
  }));

  // Bar chart (Sales by Console)
  const salesByConsoleRaw = {};
  data.forEach(d => {
    if (!salesByConsoleRaw[d.console]) salesByConsoleRaw[d.console] = 0;
    salesByConsoleRaw[d.console] += d.totalSales;
  });
  
  const salesByConsole = Object.keys(salesByConsoleRaw).map(c => ({
    name: c,
    sales: salesByConsoleRaw[c]
  }));

  // Pie chart (Genre Distribution) - simplified
  const genreCountRaw = {};
  data.forEach(d => {
    if (!d.genres) return;
    const mainGenre = d.genres.split(',')[0].trim();
    if (!genreCountRaw[mainGenre]) genreCountRaw[mainGenre] = 0;
    genreCountRaw[mainGenre] += 1;
  });

    const genreDistribution = Object.keys(genreCountRaw)
    .map(g => ({ name: g, value: genreCountRaw[g] }))
    .sort((a,b) => b.value - a.value)
    .slice(0, 5); // top 5 genres

  res.json({
    summary,
    availableGenres,
    salesByYear,
    salesByConsole,
    genreDistribution,
    tableData: data.slice(0, 50) // Send top 50 for table
  });
});

app.post('/api/chat', async (req, res) => {
  const { message, filters } = req.body;
  const { data, summary } = getFilteredData(filters || {});

  // Generate extended contextual data for the AI
  const salesByYearRaw = {};
  const genreCountRaw = {};
  data.forEach(d => {
    if(d.releaseDate) {
      const year = d.releaseDate.substring(0, 4);
      if (!salesByYearRaw[year]) salesByYearRaw[year] = 0;
      salesByYearRaw[year] += d.totalSales;
    }
    if (d.genres) {
      const mainGenre = d.genres.split(',')[0].trim();
      if (!genreCountRaw[mainGenre]) genreCountRaw[mainGenre] = 0;
      genreCountRaw[mainGenre] += 1;
    }
  });

  const topGenresContext = Object.keys(genreCountRaw)
    .sort((a,b) => genreCountRaw[b] - genreCountRaw[a])
    .slice(0, 5)
    .map(g => `${g} (${genreCountRaw[g]} game)`)
    .join(', ');

  const highestSalesYear = Object.keys(salesByYearRaw).length > 0 
    ? Object.keys(salesByYearRaw).reduce((a, b) => salesByYearRaw[a] > salesByYearRaw[b] ? a : b) 
    : 'N/A';

  const lowestSalesYear = Object.keys(salesByYearRaw).length > 0 
    ? Object.keys(salesByYearRaw).reduce((a, b) => salesByYearRaw[a] < salesByYearRaw[b] ? a : b) 
    : 'N/A';

  const systemInstruction = `Anda adalah AI Data Analyst profesional yang bertugas pada Data Analytics Dashboard (Data Penjualan Konsol PlayStation).
Anda HARUS menjawab pertanyaan pengguna HANYA berdasarkan konteks data di bawah ini.
Jangan memberikan jawaban umum yang tidak ada hubungannya dengan data spesifik ini. Jawab dengan insight yang berguna dan jelas.

Konteks Data Saat Ini (berdasarkan filter aktif):
- Total Data (Game): ${summary.gamesCount}
- Total Penjualan: ${(summary.totalSales / 1000000).toFixed(2)} Juta Unit
- Rata-rata Penjualan: ${(summary.averageSales / 1000000).toFixed(2)} Juta Unit
- Rata-rata Rating: ${summary.averageRating}
- Top 5 Game Terlaris: ${summary.topGames.map(g => `${g.name} (${g.console}, ${(g.sales / 1000000).toFixed(2)}Jt)`).join('; ')}
- Top 5 Genre Terlaris berdasarkan kuantitas: ${topGenresContext}
- Tahun dengan Penjualan Tertinggi: ${highestSalesYear} (${salesByYearRaw[highestSalesYear] ? (salesByYearRaw[highestSalesYear] / 1000000).toFixed(2) + 'Jt' : 'N/A'})
- Tahun dengan Penjualan Terendah: ${lowestSalesYear} (${salesByYearRaw[lowestSalesYear] ? (salesByYearRaw[lowestSalesYear] / 1000000).toFixed(2) + 'Jt' : 'N/A'})`;

  // Try OpenAI first, fallback to Gemini, then fallback to Mock
  if (openaiClient) {
    try {
      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: systemInstruction
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      });
      
      return res.json({ reply: response.choices[0].message.content });
    } catch (error) {
      console.error('OpenAI Error:', error.message);
      if (error.status === 401) {
        return res.status(401).json({ error: 'API Key OpenAI tidak valid. Silakan periksa konfigurasi di .env' });
      }
      if (error.status === 429) {
        console.log('OpenAI quota exceeded. Trying Gemini fallback...');
      }
      // Fallback ke Gemini
    }
  }

  // Fallback ke Gemini jika OpenAI tidak tersedia
  if (!genAI || !process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Tidak ada AI service yang tersedia. Silakan konfigurasi OpenAI atau Gemini di .env' });
  }

  const maxRetries = 3;
  let attempt = 0;
  const models = ["gemini-2.0-flash", "gemini-2.0-flash-lite"];
  let modelIndex = 0;

  while (attempt < maxRetries) {
    try {
      const currentModel = models[Math.min(modelIndex, models.length - 1)];
      const modelWithInstruction = genAI.getGenerativeModel({ 
        model: currentModel,
        systemInstruction: systemInstruction 
      });

      const result = await modelWithInstruction.generateContent(message);
      const response = await result.response;
      return res.json({ reply: response.text() });
    } catch (error) {
      // Jika quota exceeded (429), langsung skip ke mock response
      if (error.status === 429) {
        if (error.message && error.message.includes('quota')) {
          console.log('Gemini quota exceeded. Switching to mock response...');
          break; // Skip retry, langsung ke mock
        } else if (attempt < maxRetries - 1) {
          attempt++;
          modelIndex = (modelIndex + 1) % models.length; 
          console.log(`Rate limited (429). Retrying in 10s (${attempt}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, 10000)); // 10s delay untuk retry
          continue;
        }
      }
      
      console.error("Gemini Error:", error.message);
      // Jika error lain, juga langsung ke mock response
      break;
    }
  }

  // Fallback ke Mock AI jika semua service gagal
  console.log('All AI services failed. Using mock response...');
  
  // Hitung revenue percentage top games
  const topGamesRevenue = summary.topGames.reduce((sum, g) => sum + g.totalSales, 0);
  const topGamesPercentage = ((topGamesRevenue / summary.totalSales) * 100).toFixed(1);
  
  // Hitung sales per console
  const salesByConsoleRaw = {};
  data.forEach(d => {
    if (!salesByConsoleRaw[d.console]) salesByConsoleRaw[d.console] = 0;
    salesByConsoleRaw[d.console] += d.totalSales;
  });
  const bestConsole = Object.keys(salesByConsoleRaw).reduce((a, b) => 
    salesByConsoleRaw[a] > salesByConsoleRaw[b] ? a : b
  );
  
  const mockResponses = [
    `📊 Summary Data: Dari ${summary.gamesCount} game PlayStation, total penjualan mencapai ${(summary.totalSales / 1000000).toFixed(2)}M unit. Game terlaris adalah "${summary.topGames[0]?.name}" (${summary.topGames[0]?.console}) dengan ${(summary.topGames[0]?.sales / 1000000).toFixed(2)}M unit terjual. Top 5 game saja berkontribusi ${topGamesPercentage}% dari total penjualan!`,
    
    `🏆 Top Performers: Konsol ${bestConsole} mendominasi dengan penjualan tertinggi. Genre terpopuler adalah ${topGenresContext.split('(')[0]} berdasarkan jumlah rilis game. Rating rata-rata semua game: ${summary.averageRating}/10. Game berkualitas tinggi dalam dataset menunjukkan preferensi konsumen yang jelas.`,
    
    `📈 Trend Temporal: Tahun ${highestSalesYear} mencatat puncak penjualan dengan ${salesByYearRaw[highestSalesYear] ? (salesByYearRaw[highestSalesYear] / 1000000).toFixed(2) : '0'} juta unit, sementara ${lowestSalesYear} terendah. Data ini menunjukkan siklus hidup konsol dan perubahan tren gaming sepanjang tahun.`,
    
    `💡 Market Insight: Terdapat ${summary.gamesCount} titel game dalam dataset dengan rata-rata penjualan ${(summary.averageSales / 1000000).toFixed(2)}M unit per game. Distribusi tidak merata menunjukkan market yang sangat kompetitif dengan beberapa blockbuster mendominasi.`,
    
    `🎯 Consumer Preference: Genre ${topGenresContext.split('(')[0]} merupakan pilihan utama konsumen PlayStation. Rating rata-rata ${summary.averageRating} mencerminkan ekspektasi quality tinggi. Top game "${summary.topGames[0]?.name}" menjadi benchmark untuk kesuksesan di platform ini.`,
    
    `📱 Platform Analysis: Data meliputi PS3, PS4, dan PS5 dengan pola penjualan yang berbeda per generasi. Transisi antar generasi konsol terlihat jelas dalam tren temporal. ${summary.topGames.length} game teratas mewakili strategi franchising dan sequel yang sukses.`,
    
    `💰 Revenue Distribution: ${topGamesPercentage}% penjualan berasal dari top 5 game, menunjukkan konsentrasi revenue yang tinggi. Sisanya tersebar ke ${summary.gamesCount - 5} game lainnya, menciptakan long-tail distribution yang khas industri gaming.`,
    
    `🔍 Data Characteristics: Dataset menunjukkan preferensi global untuk game tertentu di platform PlayStation. Rating ${summary.averageRating} rata-rata yang positif mengindikasikan quality control yang baik. Variasi penjualan antar titel mencerminkan diversity pilihan konsumen.`
  ];
  
  const randomReply = mockResponses[Math.floor(Math.random() * mockResponses.length)];
  return res.json({ reply: randomReply });
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
