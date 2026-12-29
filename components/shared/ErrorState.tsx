import { SecondaryButton } from './SecondaryButton';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex items-center justify-center py-12 px-4">
      <div className="bg-surface border border-line rounded-[20px] p-6 text-center max-w-sm w-full">
        <p className="text-sm text-danger font-medium mb-4">{message}</p>
        {onRetry && (
          <SecondaryButton onClick={onRetry} className="w-auto px-6 mx-auto">
            Coba lagi
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
