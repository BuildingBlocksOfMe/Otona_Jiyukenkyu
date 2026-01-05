const express = require('express');
const { body } = require('express-validator');
const PostController = require('../controllers/postController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Validation rules
const postValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 255 })
    .withMessage('タイトルは5文字以上255文字以内で入力してください'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('説明は10文字以上500文字以内で入力してください'),
  body('content')
    .trim()
    .isLength({ min: 50 })
    .withMessage('本文は50文字以上で入力してください')
];

// Routes
router.get('/', PostController.getAll);
router.get('/:id', PostController.getOne);
router.get('/user/:userId', PostController.getUserPosts);
router.post('/', authMiddleware, upload.array('images', 5), postValidation, PostController.create);
router.put('/:id', authMiddleware, upload.array('images', 5), PostController.update);
router.delete('/:id', authMiddleware, PostController.delete);

module.exports = router;
