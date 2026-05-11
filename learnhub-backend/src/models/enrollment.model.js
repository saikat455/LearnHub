const pool = require('../config/db');

const enrollStudent = async ({ student_id, course_id }) => {
  const result = await pool.query(
    `INSERT INTO enrollments (student_id, course_id)
     VALUES ($1, $2)
     ON CONFLICT (student_id, course_id) DO NOTHING
     RETURNING *`,
    [student_id, course_id]
  );
  return result.rows[0];
};

const isEnrolled = async ({ student_id, course_id }) => {
  const result = await pool.query(
    `SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2`,
    [student_id, course_id]
  );
  return result.rows.length > 0;
};

const getStudentEnrollments = async (student_id) => {
  const result = await pool.query(
    `SELECT e.*, 
            c.title, c.slug, c.thumbnail, c.level, c.total_lessons, c.total_duration,
            u.name AS instructor_name,
            COALESCE(
              (SELECT COUNT(*) FROM lesson_progress lp
               WHERE lp.student_id = e.student_id
               AND lp.course_id = e.course_id
               AND lp.is_completed = true)::FLOAT
              / NULLIF(c.total_lessons, 0) * 100, 0
            )::NUMERIC(5,1) AS progress_percent
     FROM enrollments e
     JOIN courses c ON e.course_id = c.id
     JOIN users u   ON c.instructor_id = u.id
     WHERE e.student_id = $1
     ORDER BY e.enrolled_at DESC`,
    [student_id]
  );
  return result.rows;
};

const getCourseEnrollments = async (course_id) => {
  const result = await pool.query(
    `SELECT e.*, u.name, u.email, u.avatar
     FROM enrollments e
     JOIN users u ON e.student_id = u.id
     WHERE e.course_id = $1
     ORDER BY e.enrolled_at DESC`,
    [course_id]
  );
  return result.rows;
};

const unenrollStudent = async ({ student_id, course_id }) => {
  await pool.query(
    `DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2`,
    [student_id, course_id]
  );
};

const markCourseCompleted = async ({ student_id, course_id }) => {
  const result = await pool.query(
    `UPDATE enrollments SET completed_at = NOW()
     WHERE student_id = $1 AND course_id = $2
     RETURNING *`,
    [student_id, course_id]
  );
  return result.rows[0];
};

module.exports = { enrollStudent, isEnrolled, getStudentEnrollments, getCourseEnrollments, unenrollStudent, markCourseCompleted };