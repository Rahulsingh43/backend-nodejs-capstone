require('dotenv').config();
const express = require('express');
const expressPino = require('express-pino-logger');
const natural = require('natural');

// Task 2: Initialize the Express server
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(expressPino());

// Task 3: Create a POST /sentiment endpoint
app.post('/sentiment', async (req, res) => {
  // Task 4: Extract sentence from query string (per hint), with body fallback
  const { sentence } = { ...req.body, ...req.query };

  if (!sentence || typeof sentence !== 'string' || sentence.trim() === '') {
    return res.status(400).json({ error: 'No sentence provided' });
  }

  // Task 1: Import & initialize Natural SentimentAnalyzer
  const Analyzer = natural.SentimentAnalyzer;
  const stemmer = natural.PorterStemmer;
  const analyzer = new Analyzer('English', stemmer, 'senticon');

  try {
    const analysisResult = analyzer.getSentiment(sentence.split(' '));

    // Task 5: Map score to negative, neutral, or positive
    let sentiment = 'neutral';
    if (analysisResult < 0) {
      sentiment = 'negative';
    } else if (analysisResult > 0.33) {
      sentiment = 'positive';
    }

    // Task 6: Success response
    res.status(200).json({ sentimentScore: analysisResult, sentiment });
  } catch (error) {
    // Task 7: Error response
    req.log.error({ error }, 'Error performing sentiment analysis');
    res.status(500).json({ message: 'Error performing sentiment analysis' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});