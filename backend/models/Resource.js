const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a resource title'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Please specify the resource type'],
      enum: ['pdf', 'research_paper', 'notes', 'dataset', 'youtube', 'github'],
    },
    fileUrl: {
      type: String, // Path for uploaded files
    },
    externalLink: {
      type: String, // URL for external YouTube, GitHub, etc.
      trim: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Please associate this resource with a course'],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Resource', resourceSchema);
