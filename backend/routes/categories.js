const express = require('express');
const CategoryController = require('../controllers/categoryController');

const router = express.Router();

// Routes
router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getOne);

module.exports = router;
