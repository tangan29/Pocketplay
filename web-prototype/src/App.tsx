import { useEffect, useState } from 'react';
import { Cpu, Disc3, Moon, Ruler, Sun } from 'lucide-react';
import { Link, Route, Router, Switch, useLocation } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { PlayerProvider } from '@/context/PlayerContext';
import EngineeringPage from '@/pages/EngineeringPage';
import IndustrialDesignPage from '@/pages/IndustrialDesignPage';
import NotFound from '@/pages/not-found';
import SimulatorPage from '@/pages/SimulatorPage';

function TopShellBar({
  dark,
  onToggleDark,
}: {
  dark: boolean;
  onToggleDark: () => void;
}) {
  const [location] = useLocation();

  const navLinks = [
    { href: '/', label: 'Device Simulator', icon: Disc3, testId: 'nav-simulator' },
    { href: '/industrial-design', label: '3D & Industrial Design', icon: Ruler, testId: 'nav-id' },
    { href: '/engineering', label: 'Hardware & BOM Blueprint', icon: Cpu, testId: 'nav-engineering' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-xs shrink-0">
            R1
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-sm font-display font-bold tracking-tight">RONDO M1</div>
            <div className="text-[10px] font-mono text-muted-foreground">Product &amp; Hardware Lab</div>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = location === item.href || (item.href === '/' && location === '');
            return (
              <Link
                key={item.href}
                href={item.href}
                data-testid={item.testId}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleDark}
          data-testid="workbench-theme-toggle"
          title="Toggle Studio Light/Dark"
          className="w-8 h-8 rounded-md border border-border flex items-center justify-center hover:bg-accent shrink-0"
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={SimulatorPage} />
      <Route path="/industrial-design" component={IndustrialDesignPage} />
      <Route path="/engineering" component={EngineeringPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <TooltipProvider>
      <PlayerProvider>
        <Router hook={useHashLocation}>
          <div className="min-h-screen flex flex-col bg-background text-foreground">
            <TopShellBar dark={dark} onToggleDark={() => setDark((d) => !d)} />
            <div className="flex-1">
              <AppRouter />
            </div>
          </div>
        </Router>
        <Toaster />
      </PlayerProvider>
    </TooltipProvider>
  );
}
