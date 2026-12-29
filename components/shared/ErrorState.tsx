import { SecondaryButton } from './SecondaryButton';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center max-w-sm">
        <p className="text-sm text-danger mb-4">{message}</p>
        {onRetry && (
          <SecondaryButton onClick={onRetry} className="w-auto px-6">
            Coba lagi
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
