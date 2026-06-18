const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a course name'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Please add a course code'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    creditHours: {
      type: Number,
      required: [true, 'Please add credit hours'],
      min: [1, 'Credit hours must be at least 1'],
      max: [6, 'Credit hours cannot exceed 6'],
    },
    semester: {
      type: String,
      enum: ['1', '2', '3', '4', '5', '6', '7', '8'],
      required: [true, 'Please specify the semester'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please assign a teacher'],
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: ['Artificial Intelligence', 'Software Engineering', 'Core Computer Science', 'General Elective'],
      default: 'Artificial Intelligence',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Course', courseSchema);
