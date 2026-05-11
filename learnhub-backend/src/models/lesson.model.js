const pool = require('../config/db');

const createLesson = async ({ course_id, title, description, type, video_url, content, duration, position, is_free_preview }) => {
  const result = await pool.query(
    `INSERT INTO lessons (course_id, title, description, type, video_url, content, duration, position, is_free_preview)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [course_id, title, description, type || 'video', video_url, content, duration || 0, position, is_free_preview || false]
  );
  return result.rows[0];
};

const getLessonsByCourse = async (course_id) => {
  const result = await pool.query(
    `SELECT * FROM lessons WHERE course_id = $1 ORDER BY position ASC`,
    [course_id]
  );
  return result.rows;
};

const getLessonById = async (id) => {
  const result = await pool.query(`SELECT * FROM lessons WHERE id = $1`, [id]);
  return result.rows[0];
};

const updateLesson = async (id, fields) => {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const result = await pool.query(
    `UPDATE lessons SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

const deleteLesson = async (id) => {
  await pool.query(`DELETE FROM lessons WHERE id = $1`, [id]);
};

const getLastPosition = async (course_id) => {
  const result = await pool.query(
    `SELECT COALESCE(MAX(position), 0) AS max_pos FROM lessons WHERE course_id = $1`,
    [course_id]
  );
  return result.rows[0].max_pos;
};

const reorderLessons = async (lessons) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const { id, position } of lessons) {
      await client.query(`UPDATE lessons SET position = $1 WHERE id = $2`, [position, id]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateCourseTotals = async (course_id) => {
  await pool.query(
    `UPDATE courses SET
       total_lessons  = (SELECT COUNT(*) FROM lessons WHERE course_id = $1),
       total_duration = (SELECT COALESCE(SUM(duration), 0) FROM lessons WHERE course_id = $1),
       updated_at     = NOW()
     WHERE id = $1`,
    [course_id]
  );
};

module.exports = { createLesson, getLessonsByCourse, getLessonById, updateLesson, deleteLesson, getLastPosition, reorderLessons, updateCourseTotals };