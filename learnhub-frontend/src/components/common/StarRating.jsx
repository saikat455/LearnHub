import { Star } from 'lucide-react';

export default function StarRating({ rating, max = 5, size = 14 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} size={size}
          className={i < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : ''}
          style={i >= Math.round(rating) ? { color: '#2A3550' } : {}}
        />
      ))}
    </div>
  );
}