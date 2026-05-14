import Navbar from './Navbar';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: '#0A0F1E' }}>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {children}
      </main>
    </div>
  );
}