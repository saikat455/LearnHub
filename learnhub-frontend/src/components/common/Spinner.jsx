export default function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-14 w-14' : 'h-9 w-9';
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className={`${s} animate-spin rounded-full`}
        style={{ border: '2px solid rgba(201,168,76,0.15)', borderTop: '2px solid #C9A84C' }} />
      <p className="text-xs" style={{ color: '#8B9BB4' }}>Loading...</p>
    </div>
  );
}