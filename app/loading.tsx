export default function Loading() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl items-center justify-center px-6">
      <div className="flex items-center gap-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-foreground/30 border-t-foreground" />
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    </div>
  );
}

