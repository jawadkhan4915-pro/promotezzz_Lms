const Notice = require('../models/Notice');

// @desc    Create a new notice board announcement
// @route   POST /api/notices
// @access  Private/Teacher/Admin/HOD
exports.createNotice = async (req, res, next) => {
  try {
    const { title, content, targetRole } = req.body;

    const notice = await Notice.create({
      title,
      content,
      targetRole: targetRole || 'all',
      author: req.user.id,
    });

    res.status(201).json({
      success: true,
      notice,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all notices visible to the logged-in user
// @route   GET /api/notices
// @access  Private
exports.getNotices = async (req, res, next) => {
  try {
    let query = {};

    // Filter notices based on user role
    // - Students see 'all' and 'student'
    // - Teachers see 'all' and 'teacher'
    // - Admins and HODs see all notices
    if (req.user.role === 'student') {
      query.targetRole = { $in: ['all', 'student'] };
    } else if (req.user.role === 'teacher') {
      query.targetRole = { $in: ['all', 'teacher'] };
    }

    const notices = await Notice.find(query)
      .populate('author', 'name role designation')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notices.length,
      notices,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a notice board announcement
// @route   PUT /api/notices/:id
// @access  Private/Teacher/Admin/HOD
exports.updateNotice = async (req, res, next) => {
  try {
    const { title, content, targetRole } = req.body;

    let notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    // Verify authorship
    if (notice.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this notice' });
    }

    notice.title = title || notice.title;
    notice.content = content || notice.content;
    notice.targetRole = targetRole || notice.targetRole;

    await notice.save();

    res.status(200).json({
      success: true,
      notice,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a notice board announcement
// @route   DELETE /api/notices/:id
// @access  Private/Teacher/Admin/HOD
exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    // Verify authorship
    if (notice.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this notice' });
    }

    await Notice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
