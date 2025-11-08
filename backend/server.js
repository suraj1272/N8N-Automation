const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Import your route files
const authRoutes = require('./routes/auth');
const searchRoutes = require('./routes/search'); // This handles initiating search, GETs, DELETEs
const progressRoutes = require('./routes/progress');
const Search = require('./models/Search'); // Import Search model specifically for the callback route

dotenv.config();

const app = express();

// --- Middleware ---

// CORS Configuration - Allows your frontend to call the API
app.use(cors({
  origin: [
    'http://localhost:5173', // Your local Vite frontend
    'https://n8-n-automation-frontend.vercel.app', // Your deployed frontend URL
    process.env.FRONTEND_URL // Optional additional URL from env variables
  ].filter(Boolean), // Removes undefined/empty values from the array
  credentials: true // Allows cookies/authorization headers
}));

// Body Parser - Needed to read JSON data from requests (like login, signup, and the n8n callback)
app.use(express.json());

// --- MongoDB Connection ---
// Use console.error for database connection errors
mongoose.connect(process.env.MONGO_URI, {
  // These options are deprecated but often included for older tutorials
  useNewUrlParser: true,
   useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err.message)); // Log only the error message

// --- API Routes ---

// Mount your existing route handlers
app.use('/api/auth', authRoutes);


app.use('/api/search', searchRoutes);

app.use('/api/progress', progressRoutes);


// --- Callback Endpoint for n8n ---
// This is the new route n8n will call when the AI processing is finished
// --- Callback Endpoint for n8n ---
app.post('/api/search/callback', async (req, res) => {
  console.log('✅ Received callback from n8n. Body:', req.body);

  try {
    // Normalize payload from n8n
    let payload = req.body;
    if (Array.isArray(payload) && payload.length > 0) payload = payload[0];
    if (payload?.json) payload = payload.json;
    if (payload?.body) payload = payload.body;

    const { searchId, results } = payload || {};
    if (!searchId || !results) {
      console.error('❌ Callback Error: Missing searchId or results.');
      return res.status(400).json({ success: false, message: 'Missing searchId or results' });
    }

    // Parse results safely
    const tryParseJsonString = (s) => {
      if (!s || typeof s !== 'string') return null;
      try {
        return JSON.parse(s);
      } catch {
        try {
          const unescaped = s.replace(/\\"/g, '"');
          return JSON.parse(unescaped);
        } catch {
          return null;
        }
      }
    };

    let finalResultsObject = null;
    if (typeof results === 'string') {
      finalResultsObject = tryParseJsonString(results);
    } else if (typeof results === 'object' && results.output) {
      finalResultsObject = tryParseJsonString(results.output);
    } else if (typeof results === 'object') {
      finalResultsObject = results;
    }

    if (!finalResultsObject) {
      console.error(`❌ Could not parse results for search ${searchId}`);
      await Search.findByIdAndUpdate(searchId, {
        status: 'failed',
        responseData: { error: 'Invalid or unparsable JSON output from n8n', rawPreview: results },
      });
      return res.status(400).json({ success: false, message: 'Could not parse results JSON' });
    }

    // Handle new quiz format: ensure options & answer exist
    const normalizeQuiz = (quizArray) => {
      if (!Array.isArray(quizArray)) return [];
      return quizArray.map((q) => ({
        question: q.question || 'No question provided',
        options: Array.isArray(q.options) ? q.options : [],
        answer: q.answer || '',
      }));
    };

    // Normalize structure for all levels
    if (finalResultsObject.levels) {
      for (const levelKey of Object.keys(finalResultsObject.levels)) {
        const level = finalResultsObject.levels[levelKey];
        if (level.quiz) level.quiz = normalizeQuiz(level.quiz);
        // Remove coding_problems if accidentally included
        if (level.coding_problems) delete level.coding_problems;
      }
    }

    // Validate
    if (!finalResultsObject.levels) {
      console.error('❌ Invalid structure: missing levels');
      await Search.findByIdAndUpdate(searchId, {
        status: 'failed',
        responseData: { error: 'Missing "levels" in response', rawPreview: finalResultsObject },
      });
      return res.status(400).json({ success: false, message: 'Invalid structure, no levels found' });
    }

    // Save final structured result
    const updatedSearch = await Search.findByIdAndUpdate(
      searchId,
      { responseData: finalResultsObject, status: 'completed' },
      { new: true }
    );

    if (!updatedSearch) {
      console.error(`❌ Could not find Search record for ID: ${searchId}`);
      return res.status(404).json({ success: false, message: 'Search record not found' });
    }

    console.log(`✅ Updated search ${searchId} with completed status.`);
    res.status(200).json({ success: true, message: 'Callback processed successfully' });

  } catch (error) {
    console.error('❌ Critical Error processing callback:', error.message);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
});



if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;