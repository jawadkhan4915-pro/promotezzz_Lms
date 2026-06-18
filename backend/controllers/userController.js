const User = require('../models/User');

// @desc    Get all users (with optional filtering by role, search, and pagination)
// @route   GET /api/users
// @access  Private/Admin/HOD
exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    const skipIndex = (page - 1) * limit;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(skipIndex);

    res.status(200).json({
      success: true,
      count: users.length,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      totalUsers: total,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin/HOD
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, studentId, designation, semester } = req.body;

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      studentId: role === 'student' ? studentId : undefined,
      designation: (role === 'teacher' || role === 'hod') ? designation : undefined,
      semester: role === 'student' ? semester : undefined,
    });

    res.status(201).json({
      success: true,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, studentId, designation, semester, password } = req.body;
    
    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updateFields = {
      name: name || user.name,
      email: email || user.email,
      role: role || user.role,
      studentId: role === 'student' ? (studentId || user.studentId) : undefined,
      designation: (role === 'teacher' || role === 'hod') ? (designation || user.designation) : undefined,
      semester: role === 'student' ? (semester || user.semester) : undefined,
    };

    if (password) {
      // Force Mongoose password hook by saving
      user.name = updateFields.name;
      user.email = updateFields.email;
      user.role = updateFields.role;
      user.studentId = updateFields.studentId;
      user.designation = updateFields.designation;
      user.semester = updateFields.semester;
      user.password = password;
      await user.save();
    } else {
      user = await User.findByIdAndUpdate(req.params.id, updateFields, {
        new: true,
        runValidators: true,
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
