const discussionService = require('../services/discussion.service');
const { success } = require('../utils/response.utils');

const createPost = async (req, res, next) => {
  try {
    const post = await discussionService.createPost(req.user.id, req.user.role, req.body);
    return success(res, post, 'Post created', 201);
  } catch (err) { next(err); }
};

const getDiscussions = async (req, res, next) => {
  try {
    const data = await discussionService.getDiscussions(req.params.lesson_id);
    return success(res, data, 'Discussions fetched');
  } catch (err) { next(err); }
};

const updatePost = async (req, res, next) => {
  try {
    const post = await discussionService.updatePost(req.params.id, req.user.id, req.user.role, req.body.body);
    return success(res, post, 'Post updated');
  } catch (err) { next(err); }
};

const deletePost = async (req, res, next) => {
  try {
    await discussionService.deletePost(req.params.id, req.user.id, req.user.role);
    return success(res, null, 'Post deleted');
  } catch (err) { next(err); }
};

module.exports = { createPost, getDiscussions, updatePost, deletePost };