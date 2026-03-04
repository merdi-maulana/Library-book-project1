import { useState } from "react";
import { useMyReviews } from "@/hooks/useBooks";
import type { UserReview } from "@/types";
import { Search } from "lucide-react";
import ReviewCard from "../../components/ReviewCard";

export default function ReviewList() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useMyReviews(search || undefined);

  const reviews: UserReview[] = data?.reviews ?? [];

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h2 className="text-2xl font-bold">Reviews</h2>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search book"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-full border border-input bg-background py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <p className="text-sm text-muted-foreground py-4 text-center">
          Loading…
        </p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No reviews yet.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
}
