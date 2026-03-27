import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  size?: number
  showCount?: boolean
  count?: number
}

export default function StarRating({ rating, size = 14, showCount = false, count = 0 }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={size}
            className={i < Math.round(rating) ? 'star-filled fill-current' : 'star-empty fill-current'}
          />
        ))}
      </div>
      {showCount && <span className="text-xs text-muted-foreground">({count})</span>}
    </div>
  )
}
