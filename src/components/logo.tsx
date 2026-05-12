import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center gap-2 w-full py-2', className)}>
      <span className="text-2xl font-extrabold tracking-tighter bg-white text-transparent bg-clip-text shadow-md">
        LesterTask
      </span>
    </div>
  );
}