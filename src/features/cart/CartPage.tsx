import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart, useRemoveCartItem } from "@/hooks/useBooks";
import type { CartItem } from "@/types";
import defaultCover from "@/assets/img/author_img.png";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function CartPage() {
  const navigate = useNavigate();
  const { data: cart, isLoading } = useCart();
  const removeItem = useRemoveCartItem();

  const items: CartItem[] = cart?.items ?? [];

  // Checkbox state
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const allSelected = items.length > 0 && selected.size === items.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(items.map((i) => i.id)));
    }
  };

  const toggleItem = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleBorrow = () => {
    if (selected.size === 0) {
      toast.error("Please select at least one book.");
      return;
    }
    navigate("/cart/checkout");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-4">My Cart</h1>

      {items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
          Your cart is empty.
        </div>
      ) : (
        <>
          {/* Select All */}
          <label className="flex items-center gap-3 mb-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className="w-5 h-5 rounded accent-blue-600"
            />
            <span className="text-sm font-medium">Select All</span>
          </label>

          {/* Book list */}
          <div className="flex flex-col divide-y divide-neutral-100">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                checked={selected.has(item.id)}
                onToggle={() => toggleItem(item.id)}
                onRemove={() =>
                  removeItem.mutate(item.id, {
                    onError: () => toast.error("Failed to remove item"),
                  })
                }
              />
            ))}
          </div>
        </>
      )}

      {/* Sticky bottom bar */}
      {items.length > 0 && (
        <div className="sticky bottom-0 bg-white border-t border-neutral-100 mt-auto px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-neutral-500 font-medium">Total Book</p>
            <p className="text-base font-bold">{selected.size} Items</p>
          </div>
          <Button
            className="rounded-full px-8 h-11 font-bold bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleBorrow}
          >
            Borrow Book
          </Button>
        </div>
      )}
    </div>
  );
}

// ── CartItemRow ───────────────────────────────────────────────────────────────

function CartItemRow({
  item,
  checked,
  onToggle,
  onRemove,
}: {
  item: CartItem;
  checked: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  const { book } = item;

  return (
    <div className="flex items-center gap-3 py-4">
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="w-5 h-5 rounded accent-blue-600 shrink-0"
      />

      {/* Cover */}
      <img
        src={book.coverImage ?? defaultCover}
        alt={book.title}
        className="w-16 h-24 rounded-lg object-cover shrink-0"
        onError={(e) => {
          e.currentTarget.src = defaultCover;
        }}
      />

      {/* Info */}
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <span className="self-start rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs text-neutral-600">
          {book.category?.name ?? "—"}
        </span>
        <p className="font-bold text-sm leading-tight line-clamp-2">
          {book.title}
        </p>
        <p className="text-xs text-neutral-500">{book.author?.name ?? "—"}</p>
      </div>

      {/* Remove */}
      <button
        onClick={onRemove}
        className="text-xs text-red-400 hover:text-red-600 shrink-0 font-medium"
      >
        Remove
      </button>
    </div>
  );
}
