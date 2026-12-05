const express = require('express');
const router = express.Router();
const {
  generateAI,
  createContent,
  getAllContent,
  getContentById,
  updateContent,
  deleteContent,
} = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');
const { checkCredits } = require('../middleware/creditMiddleware');

// All content & AI generation routes require authentication
router.use(protect);

// AI generation endpoint
router.post('/generate', checkCredits, generateAI);

// Content CRUD endpoints
router.route('/')
  .post(createContent)
  .get(getAllContent);

router.route('/:id')
  .get(getContentById)
  .put(updateContent)
  .delete(deleteContent);

module.exports = router;
