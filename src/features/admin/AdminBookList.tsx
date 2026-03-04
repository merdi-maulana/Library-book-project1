import { useState } from "react";
import { Search, Star, MoreVertical, Eye, Pencil, Trash2 } from "lucide-react";
import { useAdminBooks, useDeleteBook } from "@/hooks/useBooks";
import defaultCover from "@/assets/img/author_img.png";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { LoadingState, EmptyState } from "@/components/ui/StateViews";

const BOOK_FILTERS = [
  { key: "all", label: "All" },
  { key: "available", label: "Available" },
  { key: "borrowed", label: "Borrowed" },
  { key: "returned", label: "Returned" },
];

export default function AdminBookList() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const { data, isLoading } = useAdminBooks({
    status: filter,
    q: q || undefined,
    page,
  });

  const deleteBook = useDeleteBook();
  const books = data?.books ?? [];
  const pagination = data?.pagination;

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteBook.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Book deleted.");
        setDeleteTarget(null);
      },
      onError: (err: any) =>
        toast.error(err?.response?.data?.message ?? "Delete failed"),
    });
  };

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h2 className="text-2xl font-bold">Book List</h2>

      {/* Add Book */}
      <Button
        className="w-full rounded-full h-12 font-bold bg-blue-600 hover:bg-blue-700 text-white"
        onClick={() => navigate("/admin/book/new")}
      >
        Add Book
      </Button>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search book"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-full border border-input bg-background py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {BOOK_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => {
              setFilter(f.key);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === f.key
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-neutral-700 border-neutral-300 hover:border-blue-400"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Book list */}
      {isLoading ? (
        <LoadingState />
      ) : books.length === 0 ? (
        <EmptyState message="No books found." />
      ) : (
        <div className="flex flex-col gap-4">
          {books.map((book: any) => (
            <div
              key={book.id}
              className="rounded-2xl bg-white border border-neutral-100 shadow-sm p-3 flex gap-3 items-center"
            >
              <img
                src={book.coverImage ?? defaultCover}
                alt={book.title}
                className="w-16 h-22 rounded-lg object-cover shrink-0"
                onError={(e) => {
                  e.currentTarget.src = defaultCover;
                }}
              />
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <span className="self-start rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs text-neutral-600">
                  {book.category?.name ?? "—"}
                </span>
                <p className="font-bold text-sm leading-tight line-clamp-2">
                  {book.title}
                </p>
                <p className="text-xs text-neutral-500">
                  {book.author?.name ?? "—"}
                </p>
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-bold">
                    {book.rating?.toFixed(1) ?? "—"}
                  </span>
                </div>
              </div>

              {/* ... menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-1.5 rounded-lg hover:bg-neutral-100 shrink-0">
                    <MoreVertical className="w-4 h-4 text-neutral-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36 rounded-xl">
                  <DropdownMenuItem
                    className="gap-2 cursor-pointer"
                    onClick={() => navigate(`/book/${book.id}`)}
                  >
                    <Eye className="w-4 h-4" /> Preview
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 cursor-pointer"
                    onClick={() => navigate(`/admin/book/edit/${book.id}`)}
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 cursor-pointer text-red-500 focus:text-red-500"
                    onClick={() => setDeleteTarget(book)}
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium">
            {page} / {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v: boolean) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Book</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.title}</strong>? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
              disabled={deleteBook.isPending}
            >
              {deleteBook.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
