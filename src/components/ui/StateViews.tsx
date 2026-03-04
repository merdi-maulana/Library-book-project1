import { Loader2 } from "lucide-react";

/** Centered spinner shown during data fetching */
export function LoadingState({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
      <Loader2 className="w-6 h-6 animate-spin" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

/** Shown when a query returns no results */
export function EmptyState({
  message = "Nothing found.",
  icon,
}: {
  message?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-2 text-muted-foreground">
      {icon && <div className="text-4xl mb-1">{icon}</div>}
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
