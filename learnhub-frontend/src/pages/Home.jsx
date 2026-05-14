import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users, Star, Zap, Shield, Globe } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';

export default function Home() {
  const stats = [
    { value: '10K+', label: 'Students' },
    { value: '500+', label: 'Courses' },
    { value: '4.9',  label: 'Avg Rating' },
    { value: '98%',  label: 'Satisfaction' },
  ];

  const features = [
    { icon: Zap,    title: 'Expert-Led',      desc: 'Learn from industry professionals with real-world experience and proven track records.' },
    { icon: Globe,  title: 'Learn Anywhere',  desc: 'Access your courses on any device, anytime. Progress syncs automatically across sessions.' },
    { icon: Shield, title: 'Quality Assured', desc: 'Every course is reviewed and rated by thousands of students before being featured.' },
  ];

  return (
    <MainLayout>
      {/* Hero */}
      <div className="relative pt-10 pb-24 text-center overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20"
            style={{ background: 'radial-gradient(ellipse, #C9A84C 0%, transparent 70%)', filter: 'blur(60px)' }} />
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-8 animate-fade-up"
            style={{ background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)', color: '#C9A84C' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Now with AI-powered learning paths
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6 animate-fade-up stagger-1"
            style={{ color: '#EEF2FF' }}>
            Master any skill.<br />
            <span className="gold-text">At your own pace.</span>
          </h1>

          <p className="text-lg max-w-xl mx-auto mb-10 animate-fade-up stagger-2" style={{ color: '#8B9BB4', lineHeight: 1.7 }}>
            Join thousands of learners building real skills with courses taught by top professionals. Start free today.
          </p>

          <div className="flex items-center justify-center gap-4 animate-fade-up stagger-3">
            <Link to="/courses" className="btn-primary px-8 py-3 text-base">
              Explore Courses <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn-secondary px-8 py-3 text-base">
              Start Teaching
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-16 animate-fade-up stagger-4">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="font-display text-2xl font-bold gold-text">{value}</div>
                <div className="text-xs mt-0.5" style={{ color: '#8B9BB4' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-16">
        <div className="text-center mb-12">
          <p className="section-label mb-3">Why LearnHub</p>
          <h2 className="font-display text-3xl font-bold" style={{ color: '#EEF2FF' }}>
            Everything you need to succeed
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="stat-card group animate-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110"
                style={{ background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)' }}>
                <Icon size={20} style={{ color: '#C9A84C' }} />
              </div>
              <h3 className="font-display font-semibold mb-2" style={{ color: '#EEF2FF' }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: '#8B9BB4' }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-3xl p-12 text-center my-8 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #141C2E 0%, #1a2440 100%)', border: '1px solid #1E2A42' }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 60%)' }} />
        <div className="relative z-10">
          <h2 className="font-display text-3xl font-bold mb-4" style={{ color: '#EEF2FF' }}>
            Ready to start learning?
          </h2>
          <p className="mb-8 max-w-md mx-auto" style={{ color: '#8B9BB4' }}>
            Create a free account and get access to hundreds of expert-led courses today.
          </p>
          <Link to="/register" className="btn-primary px-10 py-3 text-base">
            Get Started Free <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}