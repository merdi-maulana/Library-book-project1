import { useState } from "react";
import { Search } from "lucide-react";
import { useAdminLoans } from "@/hooks/useBooks";
import LoanCard from "@/components/LoanCard";
import { LoadingState, EmptyState } from "@/components/ui/StateViews";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "returned", label: "Returned" },
  { key: "overdue", label: "Overdue" },
];

export default function AdminBorrowedList() {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminLoans({
    status: filter,
    q: q || undefined,
    page,
  });

  const loans: any[] = data?.loans ?? [];
  const pagination = data?.pagination;

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h2 className="text-2xl font-bold">Borrowed List</h2>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search book, author, borrower…"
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
        {STATUS_FILTERS.map((f) => (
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

      {/* List — uses shared LoanCard with mode="admin" */}
      {isLoading ? (
        <LoadingState />
      ) : loans.length === 0 ? (
        <EmptyState message="No loans found." />
      ) : (
        <div className="flex flex-col gap-4">
          {loans.map((loan) => (
            <LoanCard key={loan.id} loan={loan} mode="admin" />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-sm font-medium">
            {page} / {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
