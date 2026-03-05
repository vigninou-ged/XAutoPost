import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FileText, Clock, ScrollText, BarChart3,
  Settings as SettingsIcon, Zap, Menu,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/posts', label: 'Posts', icon: FileText },
  { path: '/scheduler', label: 'Scheduler', icon: Clock },
  { path: '/logs', label: 'Logs', icon: ScrollText },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Paramètres', icon: SettingsIcon },
];

function NavContent() {
  const location = useLocation();
  return (
    <>
      <div className="p-6 flex items-center gap-2.5">
        <Zap className="h-5 w-5 text-primary" />
        <span className="text-lg font-semibold tracking-tight text-foreground">XAutoPost</span>
      </div>
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              location.pathname === item.path
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background">
      <aside className="hidden md:flex w-60 border-r border-border flex-col shrink-0">
        <NavContent />
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="md:hidden flex items-center gap-3 p-4 border-b border-border">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 p-0">
              <NavContent />
            </SheetContent>
          </Sheet>
          <Zap className="h-5 w-5 text-primary" />
          <span className="font-semibold">XAutoPost</span>
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
