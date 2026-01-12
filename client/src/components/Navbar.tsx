import { Link, useLocation } from 'wouter';
import { Trophy, Users, Shield, Settings, LogIn, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { useState } from 'react';

export function Navbar() {
  const [location] = useLocation();
  const { isAdmin, logout } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home', icon: null },
    { href: '/leaderboard/players', label: 'Players', icon: Users },
    { href: '/leaderboard/clans', label: 'Clans', icon: Shield },
  ];

  const isActive = (href: string) => {
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group" data-testid="link-home">
            <div className="w-10 h-10 rounded-lg gradient-rust flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display text-xl font-bold tracking-wide text-foreground">
                RUST <span className="text-primary">EMPIRES</span>
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive(item.href) ? 'secondary' : 'ghost'}
                  className={`font-display tracking-wide ${isActive(item.href) ? 'text-primary' : ''}`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {isAdmin ? (
              <>
                <Link href="/admin">
                  <Button variant="outline" className="font-display border-primary/30 text-primary hover:bg-primary/10" data-testid="link-admin">
                    <Settings className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </Link>
                <Button variant="ghost" onClick={logout} className="text-muted-foreground" data-testid="button-logout">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Link href="/login">
                <Button variant="outline" className="font-display border-primary/30" data-testid="link-login">
                  <LogIn className="w-4 h-4 mr-2" />
                  Admin Login
                </Button>
              </Link>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-in">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
                  <Button
                    variant={isActive(item.href) ? 'secondary' : 'ghost'}
                    className={`w-full justify-start font-display ${isActive(item.href) ? 'text-primary' : ''}`}
                  >
                    {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                    {item.label}
                  </Button>
                </Link>
              ))}
              <div className="border-t border-border/50 pt-2 mt-2">
                {isAdmin ? (
                  <>
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start font-display text-primary">
                        <Settings className="w-4 h-4 mr-2" />
                        Admin Panel
                      </Button>
                    </Link>
                    <Button variant="ghost" onClick={() => { logout(); setMobileOpen(false); }} className="w-full justify-start text-muted-foreground">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start font-display">
                      <LogIn className="w-4 h-4 mr-2" />
                      Admin Login
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}