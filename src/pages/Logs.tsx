import { useState, useMemo } from 'react';
import { useLogs, usePosts } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { EventType } from '@/lib/types';

const eventLabels: Record<EventType, string> = {
  scheduled: 'Programmé',
  published: 'Publié',
  error: 'Erreur',
};

const eventDotClass: Record<EventType, string> = {
  scheduled: 'bg-status-scheduled',
  published: 'bg-status-published',
  error: 'bg-status-failed',
};

export default function Logs() {
  const { logs } = useLogs();
  const { posts } = usePosts();
  const [filterType, setFilterType] = useState<string>('all');
  const [filterDate, setFilterDate] = useState('');

  const filtered = useMemo(() => {
    return logs.filter(log => {
      if (filterType !== 'all' && log.event_type !== filterType) return false;
      if (filterDate) {
        const logDate = format(new Date(log.created_at), 'yyyy-MM-dd');
        if (logDate !== filterDate) return false;
      }
      return true;
    });
  }, [logs, filterType, filterDate]);

  const getPostContent = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    return post?.content?.slice(0, 50) || 'Post supprimé';
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <h1 className="text-2xl font-bold">Logs</h1>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[180px] bg-secondary border-border">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="scheduled">Programmé</SelectItem>
            <SelectItem value="published">Publié</SelectItem>
            <SelectItem value="error">Erreur</SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          className="w-full sm:w-[180px] bg-secondary border-border"
        />
        {(filterType !== 'all' || filterDate) && (
          <Button variant="ghost" size="sm" onClick={() => { setFilterType('all'); setFilterDate(''); }}>
            Réinitialiser
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{filtered.length} entrée{filtered.length > 1 ? 's' : ''}</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">Aucun log trouvé.</p>
          ) : (
            <div className="space-y-1">
              {filtered.map(log => (
                <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                  <span className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${eventDotClass[log.event_type]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        {eventLabels[log.event_type]}
                      </span>
                      <span className="text-xs text-muted-foreground/50">
                        {format(new Date(log.created_at), 'dd/MM/yyyy HH:mm:ss')}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{log.message}</p>
                    <Link
                      to="/posts"
                      className="text-xs text-primary/70 hover:text-primary mt-1 inline-flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {getPostContent(log.post_id)}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
