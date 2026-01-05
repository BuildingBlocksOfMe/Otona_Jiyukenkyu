const express = require('express');
const { body } = require('express-validator');
const CommentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Validation
const commentValidation = [
  body('post_id')
    .isInt()
    .withMessage('有効な投稿IDを指定してください'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('コメントは1文字以上1000文字以内で入力してください')
];

// Routes
router.post('/', authMiddleware, commentValidation, CommentController.create);
router.get('/post/:postId', CommentController.getByPostId);
router.delete('/:id', authMiddleware, CommentController.delete);

module.exports = router;
