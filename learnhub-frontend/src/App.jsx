import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/common/ProtectedRoute';

import Home                from './pages/Home';
import Login               from './pages/auth/Login';
import Register            from './pages/auth/Register';
import Courses             from './pages/Courses';
import CourseDetail        from './pages/CourseDetail';
import NotFound            from './pages/NotFound';
import StudentDashboard    from './pages/student/StudentDashboard';
import LearnCourse         from './pages/student/LearnCourse';
import SubmitReview        from './pages/student/SubmitReview';
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import CreateCourse        from './pages/instructor/CreateCourse';
import EditCourse          from './pages/instructor/EditCourse';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontSize: '14px' },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/"              element={<Home />} />
          <Route path="/login"         element={<Login />} />
          <Route path="/register"      element={<Register />} />
          <Route path="/courses"       element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />

          {/* Student */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/learn/:courseId" element={
            <ProtectedRoute roles={['student']}><LearnCourse /></ProtectedRoute>
          } />
          <Route path="/review/:courseId" element={
            <ProtectedRoute roles={['student']}><SubmitReview /></ProtectedRoute>
          } />

          {/* Instructor */}
          <Route path="/instructor/dashboard" element={
            <ProtectedRoute roles={['instructor']}><InstructorDashboard /></ProtectedRoute>
          } />
          <Route path="/instructor/courses/create" element={
            <ProtectedRoute roles={['instructor']}><CreateCourse /></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:id/edit" element={
            <ProtectedRoute roles={['instructor']}><EditCourse /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}