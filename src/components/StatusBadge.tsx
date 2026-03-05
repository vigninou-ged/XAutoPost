import { cn } from '@/lib/utils';
import type { PostStatus } from '@/lib/types';

const statusConfig: Record<PostStatus, { label: string; className: string }> = {
  draft: { label: 'Brouillon', className: 'bg-status-draft/15 text-status-draft border-status-draft/25' },
  scheduled: { label: 'Programmé', className: 'bg-status-scheduled/15 text-status-scheduled border-status-scheduled/25' },
  published: { label: 'Publié', className: 'bg-status-published/15 text-status-published border-status-published/25' },
  failed: { label: 'Échoué', className: 'bg-status-failed/15 text-status-failed border-status-failed/25' },
};

export function StatusBadge({ status }: { status: PostStatus }) {
  const config = statusConfig[status];
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
      config.className
    )}>
      {config.label}
    </span>
  );
}
