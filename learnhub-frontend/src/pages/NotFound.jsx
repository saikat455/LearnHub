import { Link } from 'react-router-dom';
import { GraduationCap, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#0A0F1E' }}>
      <div className="text-center animate-fade-up">
        <div className="relative inline-block mb-8">
          <div className="text-8xl font-display font-bold gold-text">404</div>
          <div className="absolute inset-0 blur-3xl opacity-20"
            style={{ background: 'radial-gradient(circle, #C9A84C, transparent)' }} />
        </div>
        <h1 className="font-display text-2xl font-bold mb-3" style={{ color: '#EEF2FF' }}>Page not found</h1>
        <p className="mb-8" style={{ color: '#8B9BB4' }}>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary px-8 py-3">
          <ArrowLeft size={15} /> Back to Home
        </Link>
      </div>
    </div>
  );
}