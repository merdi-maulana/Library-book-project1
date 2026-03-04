import defaultProfile from "@/assets/img/author_img.png";
import type { UserReview } from "@/types";
import { Star } from "lucide-react";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReviewCard({ review }: { review: UserReview }) {
  const { book, star, comment, createdAt } = review;

  return (
    <div className="rounded-2xl bg-white border border-neutral-100 shadow-sm overflow-hidden">
      {/* Timestamp */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs text-neutral-500">{formatDateTime(createdAt)}</p>
      </div>

      <hr className="border-neutral-100 mx-4" />

      {/* Book row */}
      <div className="flex gap-3 px-4 py-3">
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-16 h-24 rounded-lg object-cover shrink-0"
          onError={(e) => {
            e.currentTarget.src = defaultProfile;
          }}
        />
        <div className="flex flex-col gap-1 justify-center min-w-0">
          <span className="self-start rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs text-neutral-600">
            {book.category?.name ?? "—"}
          </span>
          <p className="font-bold text-sm leading-tight line-clamp-2">
            {book.title}
          </p>
          <p className="text-xs text-neutral-500">{book.author?.name ?? "—"}</p>
        </div>
      </div>

      <hr className="border-neutral-100 mx-4" />

      {/* Star rating + comment */}
      <div className="px-4 py-3 flex flex-col gap-2">
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < star
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-neutral-200 text-neutral-200"
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-neutral-700 leading-relaxed">{comment}</p>
      </div>
    </div>
  );
}
