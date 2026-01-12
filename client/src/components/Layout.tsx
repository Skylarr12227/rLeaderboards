import { Navbar } from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 bg-noise pointer-events-none" />
      <Navbar />
      <main className="relative">{children}</main>
      <footer className="border-t border-border/50 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-display text-muted-foreground text-sm">
            RUST EMPIRES Leaderboard &middot; Stats Tracker
          </p>
          <p className="text-xs text-muted-foreground/60 mt-2">
            All data is manually recorded. Rust is a trademark of Facepunch Studios.
          </p>
        </div>
      </footer>
    </div>
  );
}