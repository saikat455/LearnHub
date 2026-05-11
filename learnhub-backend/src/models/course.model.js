const pool = require('../config/db');

const createCourse = async ({ instructor_id, category_id, title, slug, description, price, level, language, requirements, what_you_learn }) => {
  const result = await pool.query(
    `INSERT INTO courses 
      (instructor_id, category_id, title, slug, description, price, level, language, requirements, what_you_learn)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     RETURNING *`,
    [instructor_id, category_id, title, slug, description, price || 0, level || 'beginner', language || 'English', requirements || [], what_you_learn || []]
  );
  return result.rows[0];
};

const getAllCourses = async ({ status = 'published', category_id, level, search, page = 1, limit = 10 }) => {
  let conditions = ['c.status = $1'];
  let values = [status];
  let idx = 2;

  if (category_id) { conditions.push(`c.category_id = $${idx++}`); values.push(category_id); }
  if (level)       { conditions.push(`c.level = $${idx++}`);        values.push(level); }
  if (search)      { conditions.push(`(c.title ILIKE $${idx} OR c.description ILIKE $${idx})`); values.push(`%${search}%`); idx++; }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const result = await pool.query(
    `SELECT c.*, 
            u.name AS instructor_name, u.avatar AS instructor_avatar,
            cat.name AS category_name,
            COALESCE(AVG(r.rating), 0)::NUMERIC(3,1) AS avg_rating,
            COUNT(DISTINCT r.id) AS review_count,
            COUNT(DISTINCT e.id) AS enrollment_count
     FROM courses c
     LEFT JOIN users u       ON c.instructor_id = u.id
     LEFT JOIN categories cat ON c.category_id  = cat.id
     LEFT JOIN reviews r      ON c.id = r.course_id
     LEFT JOIN enrollments e  ON c.id = e.course_id
     WHERE ${where}
     GROUP BY c.id, u.name, u.avatar, cat.name
     ORDER BY c.created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    [...values, limit, offset]
  );

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM courses c WHERE ${where}`,
    values
  );

  return {
    courses: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
  };
};

const getCourseBySlug = async (slug) => {
  const result = await pool.query(
    `SELECT c.*,
            u.name AS instructor_name, u.avatar AS instructor_avatar, u.bio AS instructor_bio,
            cat.name AS category_name,
            COALESCE(AVG(r.rating), 0)::NUMERIC(3,1) AS avg_rating,
            COUNT(DISTINCT r.id)  AS review_count,
            COUNT(DISTINCT e.id)  AS enrollment_count
     FROM courses c
     LEFT JOIN users u        ON c.instructor_id = u.id
     LEFT JOIN categories cat  ON c.category_id  = cat.id
     LEFT JOIN reviews r       ON c.id = r.course_id
     LEFT JOIN enrollments e   ON c.id = e.course_id
     WHERE c.slug = $1
     GROUP BY c.id, u.name, u.avatar, u.bio, cat.name`,
    [slug]
  );
  return result.rows[0];
};

const getCourseById = async (id) => {
  const result = await pool.query(`SELECT * FROM courses WHERE id = $1`, [id]);
  return result.rows[0];
};

const updateCourse = async (id, fields) => {
  const keys = Object.keys(fields);
  const values = Object.values(fields);
  const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const result = await pool.query(
    `UPDATE courses SET ${setClause}, updated_at = NOW()
     WHERE id = $${keys.length + 1} RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

const deleteCourse = async (id) => {
  await pool.query(`DELETE FROM courses WHERE id = $1`, [id]);
};

const getInstructorCourses = async (instructor_id) => {
  const result = await pool.query(
    `SELECT c.*,
            COALESCE(AVG(r.rating), 0)::NUMERIC(3,1) AS avg_rating,
            COUNT(DISTINCT r.id) AS review_count,
            COUNT(DISTINCT e.id) AS enrollment_count
     FROM courses c
     LEFT JOIN reviews r     ON c.id = r.course_id
     LEFT JOIN enrollments e ON c.id = e.course_id
     WHERE c.instructor_id = $1
     GROUP BY c.id
     ORDER BY c.created_at DESC`,
    [instructor_id]
  );
  return result.rows;
};

module.exports = { createCourse, getAllCourses, getCourseBySlug, getCourseById, updateCourse, deleteCourse, getInstructorCourses };