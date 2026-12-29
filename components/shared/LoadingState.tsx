export function LoadingState() {
  return (
    <div className="flex items-center justify-center py-14 px-4">
      <div className="text-center">
        <div
          className="inline-block w-8 h-8 border-2 border-line border-t-forest rounded-full animate-spin mb-3"
          role="status"
          aria-label="Memuat"
        />
        <p className="text-sm text-muted">Memuat...</p>
      </div>
    </div>
  );
}
