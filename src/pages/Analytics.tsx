import { useMemo } from 'react';
import { useAnalytics, usePosts } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { format, subDays } from 'date-fns';

const CHART_PRIMARY = '#2dd4bf';
const CHART_SECONDARY = '#eab308';
const CHART_TERTIARY = '#8b5cf6';

export default function AnalyticsPage() {
  const { analytics } = useAnalytics();
  const { posts } = usePosts();

  const publishedPosts = posts.filter(p => p.status === 'published');

  const dailyData = useMemo(() => {
    const days: { date: string; impressions: number; clicks: number; likes: number; retweets: number; ctr: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const label = format(date, 'dd/MM');

      const dayPosts = publishedPosts.filter(p => {
        const pd = format(new Date(p.scheduled_at), 'yyyy-MM-dd');
        return pd === dateStr;
      });

      const dayAnalytics = dayPosts
        .map(p => analytics.find(a => a.post_id === p.id))
        .filter(Boolean);

      const impressions = dayAnalytics.reduce((s, a) => s + (a?.impressions || 0), 0);
      const clicks = dayAnalytics.reduce((s, a) => s + (a?.clicks || 0), 0);
      const likes = dayAnalytics.reduce((s, a) => s + (a?.likes || 0), 0);
      const retweets = dayAnalytics.reduce((s, a) => s + (a?.retweets || 0), 0);
      const ctr = impressions > 0 ? parseFloat(((clicks / impressions) * 100).toFixed(2)) : 0;

      days.push({ date: label, impressions, clicks, likes, retweets, ctr });
    }
    return days;
  }, [analytics, publishedPosts]);

  const totals = useMemo(() => ({
    impressions: analytics.reduce((s, a) => s + a.impressions, 0),
    likes: analytics.reduce((s, a) => s + a.likes, 0),
    retweets: analytics.reduce((s, a) => s + a.retweets, 0),
    clicks: analytics.reduce((s, a) => s + a.clicks, 0),
    avgCtr: analytics.length > 0
      ? parseFloat((analytics.reduce((s, a) => s + a.ctr, 0) / analytics.length * 100).toFixed(2))
      : 0,
  }), [analytics]);

  const topPosts = useMemo(() => {
    return publishedPosts
      .map(p => {
        const a = analytics.find(an => an.post_id === p.id);
        return { ...p, analytics: a };
      })
      .filter(p => p.analytics)
      .sort((a, b) => (b.analytics?.impressions || 0) - (a.analytics?.impressions || 0))
      .slice(0, 5);
  }, [publishedPosts, analytics]);

  const tooltipStyle = {
    contentStyle: { background: 'hsl(228, 14%, 12%)', border: '1px solid hsl(228, 10%, 18%)', borderRadius: '8px' },
    labelStyle: { color: 'hsl(210, 20%, 70%)' },
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <h1 className="text-2xl font-bold">Analytics</h1>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Impressions', value: totals.impressions.toLocaleString() },
          { label: 'Likes', value: totals.likes.toLocaleString() },
          { label: 'Retweets', value: totals.retweets.toLocaleString() },
          { label: 'Clicks', value: totals.clicks.toLocaleString() },
          { label: 'CTR moyen', value: `${totals.avgCtr}%` },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Impressions – 7 jours</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 10%, 16%)" />
                <XAxis dataKey="date" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 12 }} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="impressions" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">CTR – 7 jours</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 10%, 16%)" />
                <XAxis dataKey="date" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 12 }} unit="%" />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="ctr" stroke={CHART_SECONDARY} strokeWidth={2} dot={{ fill: CHART_SECONDARY }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top 5 posts</CardTitle>
        </CardHeader>
        <CardContent>
          {topPosts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">Aucune donnée disponible.</p>
          ) : (
            <div className="space-y-3">
              {topPosts.map((post, i) => (
                <div key={post.id} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/40">
                  <span className="text-lg font-bold text-muted-foreground w-6 text-center">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{post.content}</p>
                    <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{post.analytics?.impressions.toLocaleString()} impr.</span>
                      <span>{post.analytics?.likes} likes</span>
                      <span>{post.analytics?.retweets} RT</span>
                      <span>{((post.analytics?.ctr || 0) * 100).toFixed(1)}% CTR</span>
                    </div>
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
