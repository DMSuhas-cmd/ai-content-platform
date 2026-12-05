const Content = require('../models/Content');
const User = require('../models/User');
const { generateContent: aiGenerate } = require('../services/aiService');

/**
 * @desc    Generate AI Content
 * @route   POST /api/content/generate
 * @access  Private or Public
 */
const generateAI = async (req, res, next) => {
  try {
    const { topic, contentType, tone, length } = req.body;

    if (!topic || !contentType) {
      return res.status(400).json({
        success: false,
        message: 'Topic and content type are required.',
      });
    }

    const result = await aiGenerate({
      topic,
      contentType,
      tone: tone || 'Professional',
      length: length || 'Medium (~300 words)',
    });

    const generatedText = typeof result === 'object' ? result.text : result;
    const aiSource = typeof result === 'object' ? result.source : 'AI Engine';
    const wordCount = generatedText.trim().split(/\s+/).filter(Boolean).length;

    // Track words and generation count if user is logged in
    let userQuota = null;
    if (req.user) {
      const user = await User.findById(req.user._id);
      if (user) {
        user.wordsGenerated += wordCount;
        await user.save();
        userQuota = {
          wordsGenerated: user.wordsGenerated,
          unlimited: true,
        };
      }
    }

    res.json({
      success: true,
      data: generatedText,
      source: aiSource,
      wordCount,
      quota: userQuota,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create and save new content record
 * @route   POST /api/content
 * @access  Private or Public
 */
const createContent = async (req, res, next) => {
  try {
    const { title, content, contentType, tone } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required.',
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Content is required.',
      });
    }

    if (!contentType || !contentType.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Content type is required.',
      });
    }

    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

    const newContent = await Content.create({
      userId: req.user ? req.user._id : undefined,
      title: title.trim(),
      content,
      contentType: contentType.trim(),
      tone: tone ? tone.trim() : 'Professional',
      wordCount,
      history: [
        {
          content,
          savedAt: new Date(),
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Content saved successfully to library!',
      data: newContent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get saved contents (user-specific or public fallback)
 * @route   GET /api/content
 * @access  Private / Public
 */
const getAllContent = async (req, res, next) => {
  try {
    let filter = {};

    // If user is authenticated and not admin, show only their content
    if (req.user) {
      if (req.user.role === 'admin') {
        // Admin can view all content or specify user
        filter = {};
      } else {
        filter = {
          $or: [{ userId: req.user._id }, { userId: { $exists: false } }],
        };
      }
    }

    const contents = await Content.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contents.length,
      data: contents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single content item by ID
 * @route   GET /api/content/:id
 * @access  Private / Public
 */
const getContentById = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content item not found.',
      });
    }

    if (
      req.user.role !== 'admin' &&
      content.userId &&
      content.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this content item.',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update existing content record
 * @route   PUT /api/content/:id
 * @access  Private / Public
 */
const updateContent = async (req, res, next) => {
  try {
    const { title, content, contentType, tone } = req.body;

    const existing = await Content.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Content not found.',
      });
    }

    // Verify ownership if user is logged in and not admin
    if (
      req.user &&
      req.user.role !== 'admin' &&
      existing.userId &&
      existing.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this content item.',
      });
    }

    // Push previous version into history if content changed
    if (content && content !== existing.content) {
      existing.history.push({
        content: existing.content,
        savedAt: new Date(),
      });
      existing.content = content;
      existing.wordCount = content.trim().split(/\s+/).filter(Boolean).length;
    }

    if (title) existing.title = title.trim();
    if (contentType) existing.contentType = contentType.trim();
    if (tone) existing.tone = tone.trim();

    const updated = await existing.save();

    res.json({
      success: true,
      message: 'Content updated successfully!',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete content item
 * @route   DELETE /api/content/:id
 * @access  Private / Public
 */
const deleteContent = async (req, res, next) => {
  try {
    const item = await Content.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Content not found.',
      });
    }

    // Verify ownership
    if (
      req.user &&
      req.user.role !== 'admin' &&
      item.userId &&
      item.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this content item.',
      });
    }

    await item.deleteOne();

    res.json({
      success: true,
      message: 'Content deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateAI,
  createContent,
  getAllContent,
  getContentById,
  updateContent,
  deleteContent,
};
