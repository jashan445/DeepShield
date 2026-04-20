const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    videoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    platform: {
      type: String,
      required: true,
      enum: ['youtube', 'facebook', 'instagram', 'twitter', 'tiktok', 'pornhub', 'reddit', 'other'],
    },
    contentUrl: {
      type: String,
      required: true,
      trim: true,
    },
    reportUrl: {
      type: String, // Link to the platform's abuse report form
    },
    status: {
      type: String,
      enum: ['initiated', 'submitted', 'acknowledged', 'under_review', 'removed', 'rejected', 'escalated'],
      default: 'initiated',
    },
    referenceNumber: {
      type: String, // Ticket / reference ID from the platform
      trim: true,
    },
    notes: {
      type: String,
      maxlength: 1000,
    },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        note: String,
      },
    ],
    followUpDate: { type: Date },
    resolvedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

// Auto-log status changes
reportSchema.pre('save', function (next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
    });
    if (this.status === 'removed') {
      this.resolvedAt = new Date();
    }
  }
  next();
});

module.exports = mongoose.model('Report', reportSchema);
