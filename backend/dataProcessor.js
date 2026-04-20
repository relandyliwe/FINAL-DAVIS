import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let parsedData = [];
let summaryStats = {
  totalSales: 0,
  topGames: [],
  averageRating: 0,
  gamesCount: 0,
};

export function processCSV() {
  return new Promise((resolve, reject) => {
    const filePath = path.join(__dirname, '..', 'PlayStation Sales and Metadata (PS3PS4PS5) (Oct 2025).csv');
    
    // Reset data
    parsedData = [];
    summaryStats = {
      totalSales: 0,
      topGames: [],
      averageRating: 0,
      gamesCount: 0,
    };

    let totalRating = 0;
    let ratingCount = 0;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        // Parse numerical columns
        const totalSales = parseFloat(row['Total Sales']) || 0;
        const rating = parseFloat(row['rating']) || null;
        const metacritic = parseFloat(row['metacritic']) || null;
        const releaseDate = row['Release Date'];

        const gameRecord = {
          game: row['Game'],
          console: row['Console'],
          name: row['Name'],
          publisher: row['Publisher'],
          developer: row['Developer'],
          totalSales: totalSales,
          rating: rating,
          metacritic: metacritic,
          genres: row['genres'],
          releaseDate: releaseDate
        };

        parsedData.push(gameRecord);

        // Calculate summary
        summaryStats.totalSales += totalSales;
        summaryStats.gamesCount += 1;
        
        if (rating !== null) {
          totalRating += rating;
          ratingCount += 1;
        }
      })
      .on('end', () => {
        summaryStats.averageRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(2) : 0;
        
        // Calculate Top Games
        summaryStats.topGames = [...parsedData]
          .sort((a, b) => b.totalSales - a.totalSales)
          .slice(0, 5)
          .map(g => ({ name: g.name, console: g.console, sales: g.totalSales }));

        console.log('CSV processing completed successfully.');
        resolve();
      })
      .on('error', (error) => {
        console.error('Error processing CSV:', error);
        reject(error);
      });
  });
}

export function getData() {
  return parsedData;
}

export function getSummary() {
  return summaryStats;
}
