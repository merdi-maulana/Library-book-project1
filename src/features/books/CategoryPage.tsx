import { useState } from "react";
import type { Book } from "@/types";
import { Star, SlidersHorizontal, X } from "lucide-react";
import { useParams } from "react-router-dom";
import BookCard from "@/components/BookCard";
import { useCategories, useCategoryBooks } from "@/hooks/useBooks";
import { IoFilter } from "react-icons/io5";

const CATEGORY_LIST = [
  "Fiction",
  "Non-fiction",
  "Self-Improve",
  "Finance",
  "Science",
  "Education",
];

const RATING_LIST = [5, 4, 3, 2, 1];

export default function CategoryPage() {
  const { categoryName } = useParams<{ categoryName: string }>();
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    categoryName ? [categoryName] : [],
  );
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);

  const { data: categoriesData } = useCategories();

  // Map selected category names to their IDs
  const selectedCategoryIds =
    categoriesData
      ?.filter((cat) =>
        selectedCategories.some(
          (name) => name.toLowerCase() === cat.name.toLowerCase(),
        ),
      )
      .map((cat) => cat.id) ?? [];

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCategoryBooks({ selectedCategoryIds, selectedRatings });

  const toggleCategory = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name],
    );
  };

  const toggleRating = (rating: number) => {
    setSelectedRatings((prev) =>
      prev.includes(rating)
        ? prev.filter((r) => r !== rating)
        : [...prev, rating],
    );
  };

  const books: Book[] = data?.pages.flatMap((page) => page.data.books) ?? [];

  const filterSidebar = (
    <div className="bg-white rounded-2xl p-5 space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="font-bold text-lg mb-3">Category</h3>
        <div className="space-y-2.5">
          {CATEGORY_LIST.map((name) => (
            <label
              key={name}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(name)}
                onChange={() => toggleCategory(name)}
                className="w-4.5 h-4.5 rounded accent-blue-600"
              />
              <span className="text-sm">{name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-gray-200" />

      {/* Rating Filter */}
      <div>
        <h3 className="font-bold text-lg mb-3">Rating</h3>
        <div className="space-y-2.5">
          {RATING_LIST.map((rating) => (
            <label
              key={rating}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedRatings.includes(rating)}
                onChange={() => toggleRating(rating)}
                className="w-4.5 h-4.5 rounded accent-blue-600"
              />
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                <span className="text-sm">{rating}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-bold mb-5 ">Book List</h2>

      {/* Mobile Filter Button */}
      <div className="md:hidden mb-4 bg-white px-4 py-4 rounded-2xl">
        <button
          onClick={() => setShowMobileFilter(true)}
          className="flex items-center justify-between w-full gap-2 text-sm font-bold"
        >
          <div>FILTER</div>
          <IoFilter className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Filter Overlay */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-50 bg-black/50 md:hidden">
          <div className="absolute right-0 top-0 h-full w-72 bg-neutral-100 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Filter</h2>
              <button onClick={() => setShowMobileFilter(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="flex gap-5">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <h3 className="font-bold text-sm mb-3">FILTER</h3>
          {filterSidebar}
        </aside>

        {/* Books Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div>Loading...</div>
          ) : error ? (
            <div>Error: {error.message}</div>
          ) : (
            <>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </ul>

              {hasNextPage && (
                <div className="flex justify-center mt-6">
                  <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="px-6 py-2 w-37 h-10 text-center text-black border border-black font-bold text-sm rounded-full hover:bg-gray-100 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {isFetchingNextPage ? "Loading..." : "Load More"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
