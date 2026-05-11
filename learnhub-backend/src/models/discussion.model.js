const pool = require('../config/db');

const createPost = async ({ lesson_id, user_id, body, parent_id }) => {
  const result = await pool.query(
    `INSERT INTO discussions (lesson_id, user_id, body, parent_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [lesson_id, user_id, body, parent_id || null]
  );
  return result.rows[0];
};

const getDiscussionsByLesson = async (lesson_id) => {
  const result = await pool.query(
    `SELECT d.*, u.name AS user_name, u.avatar AS user_avatar, u.role AS user_role
     FROM discussions d
     JOIN users u ON d.user_id = u.id
     WHERE d.lesson_id = $1 AND d.parent_id IS NULL
     ORDER BY d.created_at ASC`,
    [lesson_id]
  );

  const replies = await pool.query(
    `SELECT d.*, u.name AS user_name, u.avatar AS user_avatar, u.role AS user_role
     FROM discussions d
     JOIN users u ON d.user_id = u.id
     WHERE d.lesson_id = $1 AND d.parent_id IS NOT NULL
     ORDER BY d.created_at ASC`,
    [lesson_id]
  );

  const replyMap = {};
  replies.rows.forEach(r => {
    if (!replyMap[r.parent_id]) replyMap[r.parent_id] = [];
    replyMap[r.parent_id].push(r);
  });

  return result.rows.map(post => ({
    ...post,
    replies: replyMap[post.id] || [],
  }));
};

const getPostById = async (id) => {
  const result = await pool.query(`SELECT * FROM discussions WHERE id = $1`, [id]);
  return result.rows[0];
};

const updatePost = async (id, body) => {
  const result = await pool.query(
    `UPDATE discussions SET body = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [body, id]
  );
  return result.rows[0];
};

const deletePost = async (id) => {
  await pool.query(`DELETE FROM discussions WHERE id = $1`, [id]);
};

module.exports = { createPost, getDiscussionsByLesson, getPostById, updatePost, deletePost };