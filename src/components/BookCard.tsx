import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import type { Book } from "@/types";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  return (
    <li className="rounded-2xl bg-white h-92">
      <Link to={`/book/${book.id}`}>
        <div className="h-7/10">
          <img
            src={book.coverImage}
            alt={book.title}
            className="rounded-t-2xl h-full w-full object-cover"
          />
        </div>

        <div className="p-3 py-4 gap-2 text-black h-3/10 flex flex-col justify-center">
          <h3 className="text-sm md:text-lg font-bold line-clamp-1">
            {book.title}
          </h3>
          <p className="text-sm">{book.author.name}</p>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
            <span className="text-sm font-semibold">{book.rating}</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
