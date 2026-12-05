const User = require('../models/User');
const Content = require('../models/Content');

/**
 * @desc    Get aggregate platform analytics
 * @route   GET /api/admin/stats
 * @access  Private / Admin
 */
const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalContent = await Content.countDocuments();

    // Aggregations
    const wordSumAgg = await Content.aggregate([
      { $group: { _id: null, totalWords: { $sum: '$wordCount' } } },
    ]);
    const totalWords = wordSumAgg[0]?.totalWords || 0;

    // Plans breakdown
    const plansAgg = await User.aggregate([
      { $group: { _id: '$plan', count: { $sum: 1 } } },
    ]);
    const planCounts = {
      free: 0,
      pro: 0,
      enterprise: 0,
    };
    plansAgg.forEach((item) => {
      if (item._id) planCounts[item._id] = item.count;
    });

    // Content types breakdown
    const typeAgg = await Content.aggregate([
      { $group: { _id: '$contentType', count: { $sum: 1 } } },
    ]);

    // Recent 5 users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent 5 content items
    const recentContent = await Content.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalContent,
        totalWords,
        planCounts,
        contentTypes: typeAgg,
        recentUsers,
        recentContent,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users list
 * @route   GET /api/admin/users
 * @access  Private / Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user plan or role
 * @route   PUT /api/admin/users/:id
 * @access  Private / Admin
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role, plan, creditsRemaining } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (role) user.role = role;
    if (plan) user.plan = plan;
    if (typeof creditsRemaining === 'number') user.creditsRemaining = creditsRemaining;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully.',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan,
        creditsRemaining: user.creditsRemaining,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user and their content
 * @route   DELETE /api/admin/users/:id
 * @access  Private / Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    await Content.deleteMany({ userId: user._id });
    await user.deleteOne();

    res.json({
      success: true,
      message: 'User and all associated content deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
};
