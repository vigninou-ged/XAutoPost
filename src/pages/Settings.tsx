import { useSettings } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Shield, Clock, Zap } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { settings, updateSettings } = useSettings();

  const handleSave = () => {
    toast.success('Paramètres sauvegardés');
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-2xl">
      <h1 className="text-2xl font-bold">Paramètres</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">API X (Twitter)</CardTitle>
          </div>
          <CardDescription>
            Clés d'accès pour la publication automatique via l'API officielle X.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">API Key</label>
            <Input
              type="password"
              value={settings.api_key}
              onChange={e => updateSettings({ api_key: e.target.value })}
              placeholder="Votre API key"
              className="bg-secondary border-border font-mono"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">API Secret</label>
            <Input
              type="password"
              value={settings.api_secret}
              onChange={e => updateSettings({ api_secret: e.target.value })}
              placeholder="Votre API secret"
              className="bg-secondary border-border font-mono"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Access Token</label>
            <Input
              type="password"
              value={settings.access_token}
              onChange={e => updateSettings({ access_token: e.target.value })}
              placeholder="Votre access token"
              className="bg-secondary border-border font-mono"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Scheduler</CardTitle>
          </div>
          <CardDescription>
            Configuration de la fréquence de vérification des posts programmés.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Fréquence</label>
            <Select
              value={settings.scheduler_frequency}
              onValueChange={v => updateSettings({ scheduler_frequency: v })}
            >
              <SelectTrigger className="bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5min">Toutes les 5 minutes</SelectItem>
                <SelectItem value="15min">Toutes les 15 minutes</SelectItem>
                <SelectItem value="1h">Toutes les heures</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
            <div className="flex items-center gap-3">
              <Zap className={`h-5 w-5 ${settings.scheduler_active ? 'text-primary' : 'text-muted-foreground'}`} />
              <div>
                <p className="text-sm font-medium">Scheduler automatique</p>
                <p className="text-xs text-muted-foreground">
                  {settings.scheduler_active ? 'Le scheduler est actif' : 'Le scheduler est désactivé'}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.scheduler_active}
              onCheckedChange={v => updateSettings({ scheduler_active: v })}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full sm:w-auto">
        Sauvegarder les paramètres
      </Button>
    </div>
  );
}
