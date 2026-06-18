const Resource = require('../models/Resource');
const Course = require('../models/Course');

// @desc    Upload resource or create link
// @route   POST /api/resources
// @access  Private/Teacher/Admin
exports.createResource = async (req, res, next) => {
  try {
    const { title, description, type, externalLink, courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check permissions
    if (course.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to upload resources to this course' });
    }

    let fileUrl = '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const resource = await Resource.create({
      title,
      description,
      type,
      fileUrl: fileUrl || undefined,
      externalLink: externalLink || undefined,
      course: courseId,
      uploadedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      resource,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get resources for a specific course
// @route   GET /api/resources/course/:courseId
// @access  Private
exports.getCourseResources = async (req, res, next) => {
  try {
    const resources = await Resource.find({ course: req.params.courseId })
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private/Teacher/Admin
exports.deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Verify ownership
    const course = await Course.findById(resource.course);
    if (
      resource.uploadedBy.toString() !== req.user.id &&
      (!course || course.teacher.toString() !== req.user.id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this resource' });
    }

    await Resource.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Resource deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
