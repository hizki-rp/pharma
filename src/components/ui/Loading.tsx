import { cn } from '@/utils/cn';

interface LoadingProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export function Loading({ className, size = 'md', text = 'Loading...' }: LoadingProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center min-h-[400px] gap-4', className)}>
      <div className="relative">
        <div className={cn('animate-spin rounded-full border-4 border-muted', sizeClasses[size])}>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      </div>
      {text && <p className="text-muted-foreground text-sm font-medium">{text}</p>}
    </div>
  );
}

export function LoadingSpinner({ className, size = 'md' }: Omit<LoadingProps, 'text'>) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-3',
  };

  return (
    <div className={cn('animate-spin rounded-full border-primary border-t-transparent', sizeClasses[size], className)} />
  );
}
