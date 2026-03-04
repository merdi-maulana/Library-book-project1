import type { Book, IListCategory } from "@/types";
import { Link, useSearchParams } from "react-router-dom";
import BookCard from "@/components/BookCard";
import IconFiction from "@/assets/svg/IconFiction.svg";
import IconNon from "@/assets/svg/IconNon.svg";
import IconSelf from "@/assets/svg/IconSelf.svg";
import IconFinance from "@/assets/svg/IconFinance.svg";
import IconScience from "@/assets/svg/IconScience.svg";
import IconEducation from "@/assets/svg/IconEducation.svg";
import { useBooks, useSearchBooks } from "@/hooks/useBooks";

const listCategory: IListCategory[] = [
  { name: "Fiction", icon: IconFiction },
  { name: "Non Fiction", icon: IconNon },
  { name: "Self-Improvement", icon: IconSelf },
  { name: "Finance", icon: IconFinance },
  { name: "Science", icon: IconScience },
  { name: "Education", icon: IconEducation },
];

export default function BookListPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useBooks();

  const { data: searchData, isLoading: searchLoading } = useSearchBooks(q);

  // ── Search results view ───────────────────────────────────────────────────
  if (q) {
    const searchBooks: Book[] = searchData?.books ?? [];
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Results for &ldquo;{q}&rdquo;
        </h2>
        {searchLoading ? (
          <div>Loading...</div>
        ) : searchBooks.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No books found.
          </p>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {searchBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </ul>
        )}
      </div>
    );
  }

  // ── Default view ──────────────────────────────────────────────────────────
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const books: Book[] = data?.pages.flatMap((page) => page.data.books) ?? [];

  return (
    <div>
      <div>
        <ul className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {listCategory.map((category) => (
            <li key={category.name} className="rounded-2xl p-1 bg-white h-33">
              <Link to={`/books/${category.name}`}>
                <div className="bg-[#E0ECFF] rounded-xl p-2 flex justify-center">
                  <img
                    src={category.icon}
                    alt={category.name}
                    className="object-cover"
                  />
                </div>
                <div className="p-3 py-4 gap-2 text-black flex flex-col justify-center">
                  <h3 className="text-sm md:text-lg font-bold">
                    {category.name}
                  </h3>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Recomendation</h2>
        <ul className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </ul>

        {hasNextPage && (
          <div className="flex justify-center mt-6">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-6 py-2 w-37 h-10 text-center text-black border border-black font-bold text-sm rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isFetchingNextPage ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
