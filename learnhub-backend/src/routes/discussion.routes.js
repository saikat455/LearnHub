const express = require('express');
const router  = express.Router();
const { createPost, getDiscussions, updatePost, deletePost } = require('../controllers/discussion.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/lesson/:lesson_id',  authenticate, getDiscussions);
router.post('/',                  authenticate, createPost);
router.put('/:id',                authenticate, updatePost);
router.delete('/:id',             authenticate, deletePost);

module.exports = router;