const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  searchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Search', required: true },

  // Changed: Now stores progress for all levels as a flexible object
  progress: {
    type: Map,
    of: [Number],
    default: {}
  },
  // Store quiz answers separately
  quizAnswers: {
    type: Map,
    of: String, // Store the selected answer for each quiz index
    default: {}
  },
  // Example structure:
  // progress:
  // {
  //   "modulesRead": [0, 1, 2],
  //   "quizzesCompleted": [0, 1],
  // }
  // quizAnswers:
  // {
  //   "0": "Von Neumann Architecture",
  //   "1": "Harvard Architecture"
  // }

  updatedAt: { type: Date, default: Date.now },
});

// Ensure unique progress per user and search
progressSchema.index({ userId: 1, searchId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);