const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a notice title'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Please add the content of the notice'],
    },
    targetRole: {
      type: String,
      required: true,
      enum: ['all', 'student', 'teacher'],
      default: 'all',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Notice', noticeSchema);
