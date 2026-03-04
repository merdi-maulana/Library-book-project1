import { useState } from "react";
import { Search } from "lucide-react";
import { useAdminUsers } from "@/hooks/useBooks";
import { LoadingState, EmptyState } from "@/components/ui/StateViews";

function formatDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function AdminUserList() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminUsers({ q: q || undefined, page });

  const users = data?.users ?? [];
  const pagination = data?.pagination;
  const offset = (page - 1) * 10;

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h2 className="text-2xl font-bold">User</h2>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search user"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-full border border-input bg-background py-2 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <LoadingState />
      ) : users.length === 0 ? (
        <EmptyState message="No users found." />
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((user: any, idx: number) => (
            <div
              key={user.id}
              className="rounded-2xl bg-white border border-neutral-100 shadow-sm p-4 flex flex-col gap-2"
            >
              <InfoRow label="No" value={String(offset + idx + 1)} />
              <InfoRow label="Name" value={user.name} />
              <InfoRow label="Email" value={user.email} />
              <InfoRow
                label="Nomor Handphone"
                value={String(user.phone ?? "—")}
              />
              <InfoRow label="Created at" value={formatDate(user.createdAt)} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p: number) => p - 1)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from(
              { length: Math.min(pagination.totalPages, 5) },
              (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-full text-sm font-medium ${
                      page === p
                        ? "bg-blue-600 text-white"
                        : "text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    {p}
                  </button>
                );
              },
            )}
            {pagination.totalPages > 5 && (
              <span className="text-neutral-400 text-sm">…</span>
            )}
          </div>

          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p: number) => p + 1)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm border border-neutral-200 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}
