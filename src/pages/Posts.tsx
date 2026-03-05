import { useState } from 'react';
import { usePosts, useLogs } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { StatusBadge } from '@/components/StatusBadge';
import { Trash2, Edit2, Send, X } from 'lucide-react';
import { format } from 'date-fns';
import type { Post } from '@/lib/types';

export default function Posts() {
  const { posts, addPost, updatePost, deletePost } = usePosts();
  const { addLog } = useLogs();
  const [content, setContent] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const charCount = content.length;
  const isOverLimit = charCount > 280;
  const canSubmit = content.trim().length > 0 && scheduledAt && !isOverLimit;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const isoDate = new Date(scheduledAt).toISOString();

    if (editingId) {
      updatePost(editingId, { content, scheduled_at: isoDate });
      addLog(editingId, 'scheduled', `Post modifié et reprogrammé pour ${format(new Date(scheduledAt), 'dd/MM/yyyy HH:mm')}`);
      setEditingId(null);
    } else {
      const post = addPost(content, isoDate);
      addLog(post.id, 'scheduled', `Post programmé pour ${format(new Date(scheduledAt), 'dd/MM/yyyy HH:mm')}`);
    }
    setContent('');
    setScheduledAt('');
  };

  const handleEdit = (post: Post) => {
    setContent(post.content);
    setScheduledAt(format(new Date(post.scheduled_at), "yyyy-MM-dd'T'HH:mm"));
    setEditingId(post.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setContent('');
    setScheduledAt('');
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <h1 className="text-2xl font-bold">Posts</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              {editingId ? 'Modifier le post' : 'Nouveau post'}
            </CardTitle>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={cancelEdit}>
                <X className="h-4 w-4 mr-1" /> Annuler
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Textarea
              placeholder="Quoi de neuf ?"
              value={content}
              onChange={e => setContent(e.target.value)}
              className="min-h-[100px] resize-none bg-secondary border-border"
              maxLength={300}
            />
            <div className={`text-sm mt-1.5 text-right font-medium ${
              isOverLimit ? 'text-destructive' : charCount > 250 ? 'text-status-scheduled' : 'text-muted-foreground'
            }`}>
              {charCount}/280
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="text-sm text-muted-foreground mb-1.5 block">Date & heure</label>
              <Input
                type="datetime-local"
                value={scheduledAt}
                onChange={e => setScheduledAt(e.target.value)}
                className="bg-secondary border-border"
              />
            </div>
            <Button onClick={handleSubmit} disabled={!canSubmit} className="shrink-0">
              <Send className="h-4 w-4 mr-2" />
              {editingId ? 'Modifier' : 'Programmer'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Historique</CardTitle>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucun post programmé.</p>
              <p className="text-muted-foreground/60 text-sm mt-1">Créez votre premier tweet !</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contenu</TableHead>
                    <TableHead>Date prévue</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map(post => (
                    <TableRow key={post.id}>
                      <TableCell className="max-w-[300px] truncate font-medium">
                        {post.content}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {format(new Date(post.scheduled_at), 'dd/MM/yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={post.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(post)} className="h-8 w-8">
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => deletePost(post.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
