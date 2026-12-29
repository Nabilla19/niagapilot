interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="bg-surface border border-line rounded-[20px] py-12 px-6 text-center">
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
