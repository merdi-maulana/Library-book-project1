import { useState } from "react";
import { useMyLoans } from "@/hooks/useBooks";
import type { Loan, LoanStatus } from "@/types";
import { Search } from "lucide-react";
import LoanCard from "@/components/LoanCard";
import { LoadingState, EmptyState } from "@/components/ui/StateViews";

type FilterKey = "ALL" | LoanStatus;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "BORROWED", label: "Active" },
  { key: "RETURNED", label: "Returned" },
  { key: "LATE", label: "Overdue" },
];

export default function BorrowedList() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("ALL");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useMyLoans(activeFilter);

  const loans: Loan[] = (data?.loans ?? []).filter((l) =>
    l.book.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h2 className="text-2xl font-bold">Borrowed List</h2>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search book"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-full border border-input bg-background py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === f.key
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-neutral-700 border-neutral-300 hover:border-blue-400"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingState />
      ) : loans.length === 0 ? (
        <EmptyState message="No books found." />
      ) : (
        <div className="flex flex-col gap-4">
          {loans.map((loan) => (
            <LoanCard key={loan.id} loan={loan} mode="user" />
          ))}
        </div>
      )}
    </div>
  );
}
