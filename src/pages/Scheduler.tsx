import { usePosts, useLogs, useAnalytics, useSettings } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { StatusBadge } from '@/components/StatusBadge';
import { Play, Zap, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function Scheduler() {
  const { posts, updatePost } = usePosts();
  const { addLog } = useLogs();
  const { addAnalytics } = useAnalytics();
  const { settings, updateSettings } = useSettings();

  const scheduledPosts = posts
    .filter(p => p.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());

  const publishedToday = posts.filter(p => {
    if (p.status !== 'published') return false;
    const today = new Date();
    const postDate = new Date(p.created_at);
    return postDate.toDateString() === today.toDateString();
  }).length;

  const handleSimulate = (postId: string) => {
    updatePost(postId, { status: 'published' });
    addLog(postId, 'published', 'Publication simulée avec succès');
    addAnalytics(postId);
  };

  const frequencyLabels: Record<string, string> = {
    '5min': '5 minutes',
    '15min': '15 minutes',
    '1h': '1 heure',
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <h1 className="text-2xl font-bold">Scheduler</h1>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Statut</p>
                <p className="text-lg font-semibold mt-1">
                  {settings.scheduler_active ? 'Actif' : 'Inactif'}
                </p>
              </div>
              <Switch
                checked={settings.scheduler_active}
                onCheckedChange={v => updateSettings({ scheduler_active: v })}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Fréquence</p>
                <p className="text-lg font-semibold mt-0.5">
                  {frequencyLabels[settings.scheduler_frequency] || settings.scheduler_frequency}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Publiés aujourd'hui</p>
                <p className="text-lg font-semibold mt-0.5">{publishedToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">File d'attente ({scheduledPosts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {scheduledPosts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              Aucun post en attente de publication.
            </p>
          ) : (
            <div className="space-y-3">
              {scheduledPosts.map(post => (
                <div key={post.id} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-secondary/50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{post.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(post.scheduled_at), 'dd/MM/yyyy HH:mm')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={post.status} />
                    <Button size="sm" variant="outline" onClick={() => handleSimulate(post.id)}>
                      <Play className="h-3.5 w-3.5 mr-1" /> Simuler
                    </Button>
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
