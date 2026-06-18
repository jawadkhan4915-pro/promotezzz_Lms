const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a quiz title'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Please specify the duration in minutes'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    passingMarks: {
      type: Number,
      required: [true, 'Please specify the passing marks'],
      min: [0, 'Passing marks cannot be negative'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Please set a due date for the quiz'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Quiz', quizSchema);
