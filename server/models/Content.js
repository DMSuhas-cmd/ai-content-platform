const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Allows backward compatibility for any phase 1 sample items
    },
    title: {
      type: String,
      required: [true, 'Please provide a title or topic'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content cannot be empty'],
    },
    contentType: {
      type: String,
      required: [true, 'Please select a content type'],
      trim: true,
    },
    tone: {
      type: String,
      required: [true, 'Please select a tone'],
      default: 'Professional',
      trim: true,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
    history: [
      {
        content: String,
        savedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save calculate wordCount
contentSchema.pre('save', function (next) {
  if (this.content) {
    this.wordCount = this.content.trim().split(/\s+/).filter(Boolean).length;
  }
  next();
});

module.exports = mongoose.model('Content', contentSchema);
