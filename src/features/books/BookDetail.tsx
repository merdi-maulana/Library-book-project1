import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Star, ShoppingCart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import IconUser from "@/assets/img/author_img.png";
import dayjs from "dayjs";
import BookCard from "@/components/BookCard";
import {
  useBookDetail,
  useReviews,
  useRelatedBooks,
  useAddToCart,
  useCart,
} from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hook";

export default function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const { data: book, isLoading } = useBookDetail(id);
  const { data: reviewsData } = useReviews(id);
  const { data: relatedBooksData } = useRelatedBooks(book?.categoryId);
  const { data: cart } = useCart();
  const addToCart = useAddToCart();
  const [visibleReviews, setVisibleReviews] = useState(3);

  const alreadyInCart = cart?.items?.some((i) => i.bookId === book?.id);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!book) return;
    addToCart.mutate(book.id, {
      onSuccess: () => toast.success("Added to cart!"),
      onError: (err: any) =>
        toast.error(err?.response?.data?.message ?? "Failed to add to cart"),
    });
  };

  const handleBorrowNow = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!book) return;
    if (!alreadyInCart) {
      addToCart.mutate(book.id, {
        onSuccess: () => navigate("/cart"),
        onError: (err: any) =>
          toast.error(err?.response?.data?.message ?? "Failed to add to cart"),
      });
    } else {
      navigate("/cart");
    }
  };

  if (isLoading || !book) {
    return (
      <div className="flex flex-col md:flex-row gap-8">
        <Skeleton className="w-48 h-64 rounded-xl shrink-0" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-[#1C65DA]">
        <Link to="/" className="hover:text-neutral-900 transition-colors">
          Home
        </Link>
        <span>&gt;</span>
        <Link to="/books" className="hover:text-neutral-900 transition-colors">
          Category
        </Link>
        <span>&gt;</span>
        <span className="text-neutral-900 font-medium">{book.title}</span>
      </nav>

      {/* Book Detail — two columns on desktop */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Cover */}
        <div className="shrink-0 flex justify-center md:justify-start w-full md:w-auto">
          <div className="p-1.5 bg-neutral-200 w-48 h-72">
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Book Info */}
        <div className="flex flex-col gap-4 flex-1">
          <span className="self-start border border-neutral-300 text-sm font-semibold py-1 px-3 rounded-md text-neutral-950">
            {book.category.name}
          </span>
          <h1 className="text-2xl font-bold text-neutral-950">{book.title}</h1>
          <p className="text-base text-neutral-600">{book.author.name}</p>
          <div className="flex items-center gap-1.5">
            <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
            <p className="font-bold text-neutral-950">{book.rating}</p>
          </div>

          {/* Stats */}
          <div className="flex justify-between gap-6 border-b-2 border-neutral-200 px-2 py-4 w-full">
            <div>
              <p className="font-bold text-lg mb-1">320</p>
              <p className="text-xs text-neutral-500">Page</p>
            </div>
            <div className="w-px bg-neutral-300" />
            <div>
              <p className="font-bold text-lg mb-1">212</p>
              <p className="text-xs text-neutral-500">Rating</p>
            </div>
            <div className="w-px bg-neutral-300" />
            <div>
              <p className="font-bold text-lg mb-1">{book.reviewCount}</p>
              <p className="text-xs text-neutral-500">Reviews</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xl font-bold text-neutral-950 mb-2">
              Description
            </h3>
            <p className="text-neutral-600 text-sm leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* CTA — inline on desktop, sticky on mobile */}
          <div className="hidden md:flex gap-3 mt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-full h-11 font-bold border-neutral-300"
              onClick={handleAddToCart}
              disabled={addToCart.isPending || !!alreadyInCart}
            >
              <ShoppingCart className="w-4 h-4 mr-1.5" />
              {alreadyInCart ? "In Cart" : "Add to Cart"}
            </Button>
            <Button
              className="flex-1 rounded-full h-11 font-bold bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleBorrowNow}
              disabled={addToCart.isPending}
            >
              Borrow Book
            </Button>
          </div>
        </div>
      </div>

      <hr className="border-neutral-200" />

      {/* Reviews — 2 columns on desktop */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">Review</h2>
        <div className="flex items-center gap-1">
          <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
          <p className="font-bold">
            {book.rating} ({book.reviewCount} Ulasan)
          </p>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviewsData?.slice(0, visibleReviews).map((review) => (
            <li
              key={review.id}
              className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-200 shrink-0">
                  <img
                    src={IconUser}
                    alt={review.user?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">
                    {review.user?.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {dayjs(review.createdAt).format("DD MMMM YYYY, HH:mm")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < review.star ? "fill-yellow-500 text-yellow-500" : "fill-gray-300 text-gray-300"}`}
                  />
                ))}
              </div>
              <p className="text-neutral-700 text-sm leading-relaxed">
                {review.comment}
              </p>
            </li>
          ))}
        </ul>
        {reviewsData && reviewsData.length > visibleReviews && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => setVisibleReviews((p) => p + 3)}
              className="px-8 py-2 border border-neutral-300 font-bold text-sm rounded-full hover:bg-neutral-100 transition-colors"
            >
              Load More
            </button>
          </div>
        )}
      </div>

      <hr className="border-neutral-200" />

      {/* Related Books */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-neutral-900">Related Books</h2>
        <ul className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {relatedBooksData?.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </ul>
      </div>

      {/* Mobile sticky CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-100 shadow-lg px-4 py-4 flex gap-3 z-40">
        <Button
          variant="outline"
          className="flex-1 rounded-full h-12 font-bold border-neutral-300"
          onClick={handleAddToCart}
          disabled={addToCart.isPending || !!alreadyInCart}
        >
          <ShoppingCart className="w-4 h-4 mr-1.5" />
          {alreadyInCart ? "In Cart" : "Add to Cart"}
        </Button>
        <Button
          className="flex-1 rounded-full h-12 font-bold bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleBorrowNow}
          disabled={addToCart.isPending}
        >
          Borrow Book
        </Button>
      </div>
    </div>
  );
}
