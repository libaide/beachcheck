import { Star } from "lucide-react";

type RatingStarsProps = {
  rating: number;
};

export function RatingStars({ rating }: RatingStarsProps) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} de 5`}>
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = index + 1 <= Math.round(rating);

        return (
          <Star
            key={index}
            className={filled ? "fill-amber-300 text-amber-300" : "text-slate-600"}
            size={16}
            strokeWidth={2.25}
          />
        );
      })}
      <span className="ml-1 text-sm font-semibold text-slate-100">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
