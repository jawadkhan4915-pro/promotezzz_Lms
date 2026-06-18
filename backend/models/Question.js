const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Please add the question text'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'Please add at least two options'],
      validate: {
        validator: function (val) {
          return val.length >= 2;
        },
        message: 'A question must have at least 2 options',
      },
    },
    correctAnswerIndex: {
      type: Number,
      required: [true, 'Please specify the correct option index'],
      min: 0,
      validate: {
        validator: function (val) {
          return val < this.options.length;
        },
        message: 'Correct answer index must be within range of options',
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Question', questionSchema);
