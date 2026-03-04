import { useParams } from "react-router-dom";
import { useAuthorBooks } from "@/hooks/useBooks";
import BookCard from "@/components/BookCard";
import AuthorCard from "@/components/AuthorCard";

export default function AuthorPage() {
  const { id } = useParams();
  const { data, isLoading, error } = useAuthorBooks(id);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  const author = data;

  if (!author) return null;

  return (
    <div className="space-y-6">
      <AuthorCard key={author.author.id} author={author.author} />

      <div>
        <h3 className="text-2xl font-bold mb-3">Books List</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {author?.books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </div>
    </div>
  );
}
