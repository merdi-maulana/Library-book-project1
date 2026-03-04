import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/useBooks";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/api/axios";
import type { CartItem } from "@/types";
import defaultCover from "@/assets/img/author_img.png";
import { Button } from "@/components/ui/button";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { LoadingState } from "@/components/ui/StateViews";

// ── Types ────────────────────────────────────────────────────────────────────

interface CheckoutPayload {
  user: { name: string; email: string; phone: string | number };
  items: CartItem[];
}

// ── Hooks ────────────────────────────────────────────────────────────────────

function useCheckoutPayload() {
  return useQuery({
    queryKey: ["cartCheckout"],
    queryFn: async () => {
      const { data } = await api.get("/cart/checkout");
      return data.data as CheckoutPayload;
    },
    enabled: !!localStorage.getItem("token"),
  });
}

function useBorrowFromCart() {
  return useMutation({
    mutationFn: async (body: {
      itemIds: number[];
      days: number;
      borrowDate: string;
    }) => {
      const { data } = await api.post("/loans/from-cart", body);
      return data;
    },
  });
}

// ── Utilities ────────────────────────────────────────────────────────────────

const DURATIONS = [3, 5, 10] as const;
type Duration = (typeof DURATIONS)[number];

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function toInputDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

// ── Component ────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { data: cart } = useCart();
  const { data: payload, isLoading } = useCheckoutPayload();
  const borrow = useBorrowFromCart();

  const selectedItems: CartItem[] = payload?.items ?? cart?.items ?? [];

  const [borrowDate, setBorrowDate] = useState<string>(toInputDate(new Date()));
  const [duration, setDuration] = useState<Duration>(3);
  const [agreeReturn, setAgreeReturn] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [success, setSuccess] = useState(false);

  const returnDate = useMemo(
    () => addDays(new Date(borrowDate), duration),
    [borrowDate, duration],
  );

  const handleConfirm = () => {
    if (!agreeReturn || !agreePolicy) {
      toast.error("Please agree to both terms.");
      return;
    }
    if (selectedItems.length === 0) {
      toast.error("No items to borrow.");
      return;
    }
    borrow.mutate(
      { itemIds: selectedItems.map((i) => i.id), days: duration, borrowDate },
      {
        onSuccess: () => setSuccess(true),
        onError: (err: any) =>
          toast.error(err?.response?.data?.message ?? "Checkout failed"),
      },
    );
  };

  // ── Success ───────────────────────────────────────────────────────────────

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <CheckCircle2 className="w-20 h-20 text-blue-600" />
        <h1 className="text-2xl font-bold">Borrow Successful!</h1>
        <p className="text-neutral-500 text-sm max-w-xs">
          Please return by&nbsp;
          <span className="font-bold text-red-500">
            {formatDate(returnDate)}
          </span>
          .
        </p>
        <Button
          className="rounded-full px-8 h-11 font-bold bg-blue-600 hover:bg-blue-700 text-white w-full max-w-xs"
          onClick={() => navigate("/profile?tab=borrowed")}
        >
          See Borrow List
        </Button>
        <button
          className="text-sm text-neutral-400 underline"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    );
  }

  if (isLoading) return <LoadingState />;

  const user = payload?.user;

  return (
    <div className="flex flex-col gap-8 pb-10">
      <h1 className="text-3xl font-bold">Checkout</h1>

      {/* Desktop: two columns */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Left: User Info + Book List */}
        <div className="flex-1 flex flex-col gap-6">
          {/* User Information */}
          <section>
            <h2 className="text-lg font-bold mb-4">User Information</h2>
            <div className="flex flex-col gap-2 divide-y divide-neutral-100">
              <InfoRow label="Name" value={user?.name ?? "—"} />
              <InfoRow label="Email" value={user?.email ?? "—"} />
              <InfoRow
                label="Nomor Handphone"
                value={String(user?.phone ?? "—")}
              />
            </div>
          </section>

          <hr className="border-neutral-200" />

          {/* Book List */}
          <section>
            <h2 className="text-lg font-bold mb-3">Book List</h2>
            <div className="flex flex-col gap-3">
              {selectedItems.map((item) => (
                <CheckoutBookRow key={item.id} item={item} />
              ))}
            </div>
          </section>
        </div>

        {/* Right: Borrow Form */}
        <div className="w-full md:w-[380px] shrink-0 bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 flex flex-col gap-5">
          <h2 className="text-lg font-bold">Complete Your Borrow Request</h2>

          {/* Borrow Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Borrow Date</label>
            <div className="relative">
              <input
                type="date"
                value={borrowDate}
                min={toInputDate(new Date())}
                onChange={(e) => setBorrowDate(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 pr-10"
              />
              <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
            </div>
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Borrow Duration</label>
            {DURATIONS.map((d) => (
              <label key={d} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="duration"
                  value={d}
                  checked={duration === d}
                  onChange={() => setDuration(d)}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium">{d} Days</span>
              </label>
            ))}
          </div>

          {/* Return Date */}
          <div className="bg-neutral-50 rounded-xl px-4 py-3">
            <p className="text-sm font-semibold mb-0.5">Return Date</p>
            <p className="text-xs text-neutral-400">
              Please return the book no later than
            </p>
            <p className="text-base font-bold text-red-500">
              {formatDate(returnDate)}
            </p>
          </div>

          {/* Agreements */}
          <div className="flex flex-col gap-2.5">
            {[
              {
                key: "return",
                checked: agreeReturn,
                set: setAgreeReturn,
                label: "I agree to return the book(s) before the due date.",
              },
              {
                key: "policy",
                checked: agreePolicy,
                set: setAgreePolicy,
                label: "I accept the library borrowing policy.",
              },
            ].map(({ key, checked, set, label }) => (
              <label
                key={key}
                className="flex items-start gap-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => set(e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-blue-600 shrink-0"
                />
                <span className="text-sm text-neutral-700">{label}</span>
              </label>
            ))}
          </div>

          <Button
            className="w-full rounded-full h-12 font-bold bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleConfirm}
            disabled={borrow.isPending}
          >
            {borrow.isPending ? "Processing…" : "Confirm & Borrow"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="text-sm font-bold">{value}</p>
    </div>
  );
}

function CheckoutBookRow({ item }: { item: CartItem }) {
  const { book } = item;
  return (
    <div className="flex gap-3 bg-white rounded-xl border border-neutral-100 p-3">
      <img
        src={book.coverImage ?? defaultCover}
        alt={book.title}
        className="w-14 h-20 rounded-lg object-cover shrink-0"
        onError={(e) => {
          e.currentTarget.src = defaultCover;
        }}
      />
      <div className="flex flex-col gap-1 justify-center min-w-0">
        <span className="self-start rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs text-neutral-600">
          {book.category?.name ?? "—"}
        </span>
        <p className="font-bold text-sm leading-tight line-clamp-2">
          {book.title}
        </p>
        <p className="text-xs text-neutral-500">{book.author?.name ?? "—"}</p>
      </div>
    </div>
  );
}
