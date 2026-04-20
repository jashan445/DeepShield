const mongoose = require('mongoose');

const detectionResultSchema = new mongoose.Schema(
  {
    // Hive AI response fields
    isDeepfake: { type: Boolean },
    confidence: { type: Number, min: 0, max: 1 }, // 0–1 probability score
    modelVersion: { type: String },
    rawResponse: { type: mongoose.Schema.Types.Mixed }, // Full Hive API response
    detectedAt: { type: Date, default: Date.now },
    // Human-readable verdict
    verdict: {
      type: String,
      enum: ['authentic', 'likely_authentic', 'uncertain', 'likely_deepfake', 'deepfake'],
    },
  },
  { _id: false }
);

const platformFindingSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      enum: ['youtube', 'facebook', 'instagram', 'twitter', 'tiktok', 'pornhub', 'other'],
    },
    url: { type: String },
    reportUrl: { type: String }, // Direct link to that platform's report form
    reportedAt: { type: Date },
    reportStatus: {
      type: String,
      enum: ['not_reported', 'reported', 'under_review', 'removed', 'rejected'],
      default: 'not_reported',
    },
  },
  { _id: false }
);

const videoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // File metadata
    originalName: { type: String, required: true },
    storedName: { type: String, required: true }, // UUID-based filename
    filePath: { type: String, required: true },
    fileSize: { type: Number, required: true }, // bytes
    mimeType: { type: String, required: true },
    duration: { type: Number }, // seconds, if extractable

    // Processing status
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    errorMessage: { type: String },

    // Detection results from Hive AI
    detection: detectionResultSchema,

    // Platform findings
    platforms: [platformFindingSchema],

    // Case management
    caseNotes: { type: String, maxlength: 2000 },
    isUrgent: { type: Boolean, default: false },

    // Privacy: allow victims to delete their data
    deletedAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

// Exclude deleted videos from default queries
videoSchema.pre(/^find/, function (next) {
  this.where({ isDeleted: false });
  next();
});

// Helper: human-readable verdict from confidence score
videoSchema.statics.scoreToVerdict = function (confidence) {
  if (confidence >= 0.9) return 'deepfake';
  if (confidence >= 0.7) return 'likely_deepfake';
  if (confidence >= 0.4) return 'uncertain';
  if (confidence >= 0.2) return 'likely_authentic';
  return 'authentic';
};

module.exports = mongoose.model('Video', videoSchema);
