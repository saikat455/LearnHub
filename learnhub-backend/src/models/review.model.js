const pool = require('../config/db');

const createReview = async ({ course_id, student_id, rating, comment }) => {
  const result = await pool.query(
    `INSERT INTO reviews (course_id, student_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (course_id, student_id)
     DO UPDATE SET rating = $3, comment = $4, created_at = NOW()
     RETURNING *`,
    [course_id, student_id, rating, comment]
  );
  return result.rows[0];
};

const getReviewsByCourse = async (course_id) => {
  const result = await pool.query(
    `SELECT r.*, u.name AS student_name, u.avatar AS student_avatar
     FROM reviews r
     JOIN users u ON r.student_id = u.id
     WHERE r.course_id = $1
     ORDER BY r.created_at DESC`,
    [course_id]
  );
  return result.rows;
};

const getReviewByStudent = async ({ course_id, student_id }) => {
  const result = await pool.query(
    `SELECT * FROM reviews WHERE course_id = $1 AND student_id = $2`,
    [course_id, student_id]
  );
  return result.rows[0];
};

const deleteReview = async ({ course_id, student_id }) => {
  await pool.query(
    `DELETE FROM reviews WHERE course_id = $1 AND student_id = $2`,
    [course_id, student_id]
  );
};

const getRatingSummary = async (course_id) => {
  const result = await pool.query(
    `SELECT 
       COALESCE(AVG(rating), 0)::NUMERIC(3,1) AS avg_rating,
       COUNT(*) AS total_reviews,
       SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS five_star,
       SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS four_star,
       SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS three_star,
       SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) AS two_star,
       SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) AS one_star
     FROM reviews WHERE course_id = $1`,
    [course_id]
  );
  return result.rows[0];
};

module.exports = { createReview, getReviewsByCourse, getReviewByStudent, deleteReview, getRatingSummary };