import { usePosts, useLogs, useSettings, useAnalytics } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/StatusBadge';
import { FileText, CheckCircle, Clock, AlertTriangle, Zap } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const { posts } = usePosts();
  const { logs } = useLogs();
  const { settings } = useSettings();
  const { analytics } = useAnalytics();

  const published = posts.filter(p => p.status === 'published').length;
  const scheduled = posts.filter(p => p.status === 'scheduled').length;
  const failed = posts.filter(p => p.status === 'failed').length;

  const totalImpressions = analytics.reduce((sum, a) => sum + a.impressions, 0);

  const stats = [
    { label: 'Total Posts', value: posts.length, icon: FileText, color: 'text-primary' },
    { label: 'Publiés', value: published, icon: CheckCircle, color: 'text-status-published' },
    { label: 'Programmés', value: scheduled, icon: Clock, color: 'text-status-scheduled' },
    { label: 'Échoués', value: failed, icon: AlertTriangle, color: 'text-status-failed' },
  ];

  const recentPosts = posts.slice(0, 5);
  const recentLogs = logs.slice(0, 8);

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Vue d'ensemble de votre activité</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color} opacity-70`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Posts récents</CardTitle>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-6">Aucun post</p>
            ) : (
              <div className="space-y-3">
                {recentPosts.map(post => (
                  <div key={post.id} className="flex items-center justify-between gap-4 py-2">
                    <p className="text-sm truncate flex-1">{post.content}</p>
                    <StatusBadge status={post.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Activité récente</CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Zap className="h-3.5 w-3.5" />
                Scheduler {settings.scheduler_active ? 'actif' : 'inactif'}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-6">Aucune activité</p>
            ) : (
              <div className="space-y-2">
                {recentLogs.map(log => (
                  <div key={log.id} className="flex items-start gap-3 py-1.5 text-sm">
                    <span className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${
                      log.event_type === 'published' ? 'bg-status-published' :
                      log.event_type === 'error' ? 'bg-status-failed' :
                      'bg-status-scheduled'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-muted-foreground truncate">{log.message}</p>
                      <p className="text-xs text-muted-foreground/60 mt-0.5">
                        {format(new Date(log.created_at), 'dd/MM HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {totalImpressions > 0 && (
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Impressions totales</p>
            <p className="text-3xl font-bold mt-1">{totalImpressions.toLocaleString()}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
