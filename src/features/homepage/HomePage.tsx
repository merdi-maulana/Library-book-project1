import BookListPage from "@/features/books/BookListPage";
import AuthorCard from "@/components/AuthorCard";
import { usePopularAuthors } from "@/hooks/useBooks";

export default function HomePage() {
  const { data: authors, isLoading } = usePopularAuthors();

  return (
    <div>
      <div className="w-[361px] h-[160px] md:w-[1200px] md:h-[467px] mx-auto mb-4 rounded-2xl overflow-hidden">
        <video
          src="/video/hero.mp4"
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>
      <BookListPage />
      <hr className="my-5" />
      <div>
        <h2 className="text-2xl font-bold mb-4">Popular Author</h2>
        {isLoading ? (
          <div>Loading...</div>
        ) : (
          <ul className="grid grid-cols-1 gap-4">
            {authors?.map((author) => (
              <AuthorCard key={author.id} author={author} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
