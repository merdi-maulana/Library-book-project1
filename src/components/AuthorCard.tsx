import { Link } from "react-router-dom";
import type { Author } from "@/types";
import authorImage from "@/assets/img/author_img.png";
import Book from "@/assets/svg/book.svg";

interface AuthorCardProps {
  author: Author;
}

export default function AuthorCard({ author }: AuthorCardProps) {
  return (
    <li className="rounded-2xl bg-white">
      <Link
        to={`/author/${author.id}`}
        className="flex items-center px-3 py-0.5"
      >
        <div className="h-15 w-15">
          <img
            src={authorImage}
            alt={author.name}
            className="rounded-full h-full w-full object-cover"
          />
        </div>

        <div className="p-3 py-3 gap-2 text-black flex flex-col justify-center">
          <h3 className="text-md md:text-lg font-bold line-clamp-1">
            {author.name}
          </h3>
          <div className="flex items-center gap-1">
            <img src={Book} alt="book" />
            <span className="text-md">{author.bookCount} books</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
