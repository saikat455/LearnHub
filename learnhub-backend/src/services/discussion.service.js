const discussionModel = require('../models/discussion.model');
const enrollmentModel = require('../models/enrollment.model');
const lessonModel     = require('../models/lesson.model');

const createPost = async (user_id, userRole, { lesson_id, body, parent_id }) => {
  if (!lesson_id || !body) {
    const err = new Error('lesson_id and body are required'); err.statusCode = 400; throw err;
  }
  const lesson = await lessonModel.getLessonById(lesson_id);
  if (!lesson) {
    const err = new Error('Lesson not found'); err.statusCode = 404; throw err;
  }
  if (userRole === 'student') {
    const enrolled = await enrollmentModel.isEnrolled({ student_id: user_id, course_id: lesson.course_id });
    if (!enrolled) {
      const err = new Error('You must be enrolled to post in discussions'); err.statusCode = 403; throw err;
    }
  }
  return discussionModel.createPost({ lesson_id, user_id, body, parent_id });
};

const getDiscussions = async (lesson_id) => {
  return discussionModel.getDiscussionsByLesson(lesson_id);
};

const updatePost = async (postId, user_id, userRole, body) => {
  const post = await discussionModel.getPostById(postId);
  if (!post) {
    const err = new Error('Post not found'); err.statusCode = 404; throw err;
  }
  if (post.user_id !== user_id && userRole !== 'admin') {
    const err = new Error('Not authorized to edit this post'); err.statusCode = 403; throw err;
  }
  return discussionModel.updatePost(postId, body);
};

const deletePost = async (postId, user_id, userRole) => {
  const post = await discussionModel.getPostById(postId);
  if (!post) {
    const err = new Error('Post not found'); err.statusCode = 404; throw err;
  }
  if (post.user_id !== user_id && userRole !== 'admin') {
    const err = new Error('Not authorized to delete this post'); err.statusCode = 403; throw err;
  }
  await discussionModel.deletePost(postId);
};

module.exports = { createPost, getDiscussions, updatePost, deletePost };