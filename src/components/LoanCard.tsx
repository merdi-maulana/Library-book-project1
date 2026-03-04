import { useState } from "react";
import defaultCover from "@/assets/img/author_img.png";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Star } from "lucide-react";
import { useReturnLoan, useSubmitReview } from "@/hooks/useBooks";
import { toast } from "sonner";
import type { LoanStatus } from "@/types";

// ── Constants ─────────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<LoanStatus, string> = {
  BORROWED: "Active",
  RETURNED: "Returned",
  LATE: "Overdue",
};

export const STATUS_COLOR: Record<LoanStatus, string> = {
  BORROWED: "text-green-600 bg-green-50",
  RETURNED: "text-blue-600 bg-blue-50",
  LATE: "text-red-600 bg-red-50",
};

export const DUE_COLOR: Record<LoanStatus, string> = {
  BORROWED: "text-orange-600 bg-orange-50",
  RETURNED: "text-orange-600 bg-orange-50",
  LATE: "text-red-600 bg-red-100",
};

export function formatLoanDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface LoanCardProps {
  loan: any; // works for both Loan (user) and AdminLoan
  /** "user" = show Give Review button  |  "admin" = show borrower name */
  mode?: "user" | "admin";
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function LoanCard({ loan, mode = "user" }: LoanCardProps) {
  const { book, status, borrowedAt, dueDate, dueAt, durationDays } = loan;
  const dueDateStr: string = dueDate ?? dueAt ?? "";

  const [open, setOpen] = useState(false);
  const [star, setStar] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");

  const returnLoan = useReturnLoan();
  const submitReview = useSubmitReview();

  const isReturnable = status === "BORROWED" || status === "LATE";

  const handleSubmit = async () => {
    if (star === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    try {
      if (mode === "user" && isReturnable)
        await returnLoan.mutateAsync(loan.id);
      await submitReview.mutateAsync({ bookId: book.id, star, comment });
      toast.success("Review submitted!");
      setOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Something went wrong");
    }
  };

  const isPending = returnLoan.isPending || submitReview.isPending;

  return (
    <>
      {/* ── Card ── */}
      <div className="rounded-2xl bg-white border border-neutral-100 shadow-sm overflow-hidden">
        {/* Status / Due row */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-neutral-500 font-medium">Status</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLOR[status as LoanStatus] ?? ""}`}
            >
              {STATUS_LABELS[status as LoanStatus] ?? status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-neutral-500 font-medium">Due Date</span>
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${DUE_COLOR[status as LoanStatus] ?? "bg-neutral-100"}`}
            >
              {formatLoanDate(dueDateStr)}
            </span>
          </div>
        </div>

        <hr className="border-neutral-100 mx-4" />

        {/* Book info + right-side action */}
        <div className="flex items-center px-4 py-3 gap-3">
          {/* Cover */}
          <img
            src={book?.coverImage ?? defaultCover}
            alt={book?.title}
            className="w-16 h-24 rounded-lg object-cover shrink-0"
            onError={(e) => {
              e.currentTarget.src = defaultCover;
            }}
          />

          {/* Details */}
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="self-start rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs text-neutral-600">
              {book?.category?.name ?? "—"}
            </span>
            <p className="font-bold text-sm leading-tight line-clamp-2">
              {book?.title}
            </p>
            <p className="text-xs text-neutral-500">
              {book?.author?.name ?? "—"}
            </p>
            <p className="text-xs text-neutral-400">
              {formatLoanDate(borrowedAt)}&nbsp;·&nbsp;Duration {durationDays}{" "}
              Days
            </p>
          </div>

          {/* Right side: admin shows borrower, user shows button on mobile */}
          {mode === "admin" && loan.borrower && (
            <div className="hidden md:flex flex-col items-end gap-0.5 shrink-0">
              <p className="text-xs text-neutral-400">borrower's name</p>
              <p className="text-sm font-bold">{loan.borrower.name}</p>
            </div>
          )}
        </div>

        {/* Admin borrower name on mobile */}
        {mode === "admin" && loan.borrower && (
          <div className="md:hidden px-4 pb-3">
            <p className="text-xs text-neutral-400">borrower's name</p>
            <p className="text-sm font-bold">{loan.borrower.name}</p>
          </div>
        )}

        {/* User mode: Give Review button */}
        {mode === "user" && (
          <div className="px-4 pb-4 md:hidden">
            <Button
              className="w-full rounded-full font-bold h-10 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setOpen(true)}
            >
              {isReturnable ? "Return & Review" : "Give Review"}
            </Button>
          </div>
        )}

        {/* Desktop: button inside the card horizontally aligned */}
        {mode === "user" && (
          <div className="hidden md:flex justify-end px-4 pb-4">
            <Button
              className="rounded-full font-bold px-6 h-10 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setOpen(true)}
            >
              {isReturnable ? "Return & Review" : "Give Review"}
            </Button>
          </div>
        )}
      </div>

      {/* ── Review Dialog ── */}
      {mode === "user" && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>
                {isReturnable ? "Return & Give Review" : "Give Review"}
              </DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              {/* Book mini */}
              <div className="flex gap-3 items-center">
                <img
                  src={book?.coverImage ?? defaultCover}
                  alt={book?.title}
                  className="w-12 h-16 rounded-lg object-cover shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = defaultCover;
                  }}
                />
                <div>
                  <p className="font-bold text-sm line-clamp-2">
                    {book?.title}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {book?.author?.name}
                  </p>
                </div>
              </div>

              {isReturnable && (
                <p className="text-xs text-orange-600 bg-orange-50 rounded-lg px-3 py-2">
                  Submitting will also return this book to the library.
                </p>
              )}

              {/* Stars */}
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium">Rating</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setHovered(s)}
                      onMouseLeave={() => setHovered(0)}
                      onClick={() => setStar(s)}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          s <= (hovered || star)
                            ? "fill-yellow-400 text-yellow-400"
                            : "fill-neutral-200 text-neutral-200"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium">Comment (optional)</p>
                <textarea
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
                  rows={3}
                  placeholder="Write your thoughts…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                className="w-full rounded-full font-bold bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleSubmit}
                disabled={isPending}
              >
                {isPending
                  ? "Submitting…"
                  : isReturnable
                    ? "Return & Submit Review"
                    : "Submit Review"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
