const pool = require('../config/db');

const markLessonComplete = async ({ student_id, lesson_id, course_id }) => {
  const result = await pool.query(
    `INSERT INTO lesson_progress (student_id, lesson_id, course_id, is_completed, completed_at)
     VALUES ($1, $2, $3, true, NOW())
     ON CONFLICT (student_id, lesson_id)
     DO UPDATE SET is_completed = true, completed_at = NOW()
     RETURNING *`,
    [student_id, lesson_id, course_id]
  );
  return result.rows[0];
};

const markLessonIncomplete = async ({ student_id, lesson_id }) => {
  const result = await pool.query(
    `UPDATE lesson_progress
     SET is_completed = false, completed_at = NULL
     WHERE student_id = $1 AND lesson_id = $2
     RETURNING *`,
    [student_id, lesson_id]
  );
  return result.rows[0];
};

const getProgressByCourse = async ({ student_id, course_id }) => {
  const result = await pool.query(
    `SELECT lp.*, l.title AS lesson_title, l.position, l.duration
     FROM lesson_progress lp
     JOIN lessons l ON lp.lesson_id = l.id
     WHERE lp.student_id = $1 AND lp.course_id = $2
     ORDER BY l.position ASC`,
    [student_id, course_id]
  );
  return result.rows;
};

const getCourseCompletionPercent = async ({ student_id, course_id }) => {
  const total = await pool.query(
    `SELECT COUNT(*) FROM lessons WHERE course_id = $1`, [course_id]
  );
  const completed = await pool.query(
    `SELECT COUNT(*) FROM lesson_progress
     WHERE student_id = $1 AND course_id = $2 AND is_completed = true`,
    [student_id, course_id]
  );
  const totalCount     = parseInt(total.rows[0].count);
  const completedCount = parseInt(completed.rows[0].count);
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return { total: totalCount, completed: completedCount, percent };
};

module.exports = { markLessonComplete, markLessonIncomplete, getProgressByCourse, getCourseCompletionPercent };