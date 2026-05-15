require('./src/config/env');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const authRoutes = require('./src/routes/auth.routes');
const courseRoutes = require('./src/routes/course.routes');
const lessonRoutes = require('./src/routes/lesson.routes');
const enrollmentRoutes = require('./src/routes/enrollment.routes');
const reviewRoutes = require('./src/routes/review.routes');
const discussionRoutes = require('./src/routes/discussion.routes');
const errorMiddleware = require('./src/middleware/error.middleware');
const uploadRoutes = require('./src/routes/upload.routes');

const app = express();

app.use(helmet());
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://learnhub-frontend-blond.vercel.app",
    ],
    credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/discussions', discussionRoutes);
app.use('/api/upload', uploadRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));