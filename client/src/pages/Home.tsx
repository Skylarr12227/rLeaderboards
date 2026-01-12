import { Link } from 'wouter';
import { Trophy, Users, Shield, TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { getPlayerDailyScore, getClanDailyScore } from '@/lib/data';

export default function Home() {
  const { players, clans, challenges } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const topPlayers = players
    .map(p => ({ ...p, score: getPlayerDailyScore(challenges, p.id, today) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const topClans = clans
    .map(c => ({ ...c, score: getClanDailyScore(challenges, c.id, today) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="relative">
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[120px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-display mb-6">
              <Trophy className="w-4 h-4" />
              Official Server Leaderboard
            </div>
            
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="text-foreground">RUST</span>{' '}
              <span className="text-primary text-glow">EMPIRES</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Track your daily challenges, climb the rankings, and prove your dominance on the server. 
              Individual and clan stats recorded and visualized.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/leaderboard/players">
                <Button size="lg" className="font-display gradient-rust border-0 text-white shadow-lg hover:shadow-primary/25 hover:scale-105 transition-all" data-testid="button-view-players">
                  <Users className="w-5 h-5 mr-2" />
                  Player Rankings
                </Button>
              </Link>
              <Link href="/leaderboard/clans">
                <Button size="lg" variant="outline" className="font-display border-primary/30 hover:bg-primary/10" data-testid="button-view-clans">
                  <Shield className="w-5 h-5 mr-2" />
                  Clan Rankings
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <Card className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl gradient-rust flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">Daily Challenges</h3>
                <p className="text-muted-foreground">3 challenges per player and clan, tracked every day</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-7 h-7 text-accent-foreground" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">Trend Analysis</h3>
                <p className="text-muted-foreground">Charts showing performance over time</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors group">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-chart-3 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">Weekly & Monthly</h3>
                <p className="text-muted-foreground">Rollup views for longer-term tracking</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" />
                  Today's Top Players
                </h2>
                <Link href="/leaderboard/players">
                  <Button variant="ghost" size="sm" className="font-display text-primary" data-testid="link-all-players">
                    View All →
                  </Button>
                </Link>
              </div>
              
              <div className="space-y-3">
                {topPlayers.map((player, idx) => (
                  <Link key={player.id} href={`/player/${player.id}`}>
                    <Card className="bg-card/50 border-border/50 hover:border-primary/30 hover:bg-card/80 transition-all cursor-pointer group" data-testid={`card-player-${player.id}`}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-display font-bold text-lg ${
                          idx === 0 ? 'gradient-rust text-white' : 
                          idx === 1 ? 'bg-zinc-400 text-zinc-900' : 
                          idx === 2 ? 'bg-amber-700 text-white' : 
                          'bg-muted text-muted-foreground'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                            {player.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {clans.find(c => c.id === player.clanId)?.tag || 'No Clan'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-xl font-bold text-primary">{player.score}</p>
                          <p className="text-xs text-muted-foreground">points</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold flex items-center gap-3">
                  <Shield className="w-6 h-6 text-accent" />
                  Today's Top Clans
                </h2>
                <Link href="/leaderboard/clans">
                  <Button variant="ghost" size="sm" className="font-display text-accent" data-testid="link-all-clans">
                    View All →
                  </Button>
                </Link>
              </div>
              
              <div className="space-y-3">
                {topClans.map((clan, idx) => (
                  <Link key={clan.id} href={`/clan/${clan.id}`}>
                    <Card className="bg-card/50 border-border/50 hover:border-accent/30 hover:bg-card/80 transition-all cursor-pointer group" data-testid={`card-clan-${clan.id}`}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-display font-bold text-lg ${
                          idx === 0 ? 'bg-accent text-accent-foreground' : 
                          idx === 1 ? 'bg-zinc-400 text-zinc-900' : 
                          'bg-amber-700 text-white'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display font-semibold text-foreground group-hover:text-accent transition-colors truncate">
                            {clan.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            [{clan.tag}] • {players.filter(p => p.clanId === clan.id).length} members
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-xl font-bold text-accent">{clan.score}</p>
                          <p className="text-xs text-muted-foreground">points</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card/30 border-y border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold mb-6">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div>
              <div className="w-8 h-8 rounded-full gradient-rust flex items-center justify-center text-white font-display font-bold mb-3">1</div>
              <h3 className="font-display font-semibold text-lg mb-2">Daily Challenges</h3>
              <p className="text-muted-foreground text-sm">
                Each day, the server presents 3 challenges for players and 3 for clans. Complete them to earn points.
              </p>
            </div>
            <div>
              <div className="w-8 h-8 rounded-full gradient-rust flex items-center justify-center text-white font-display font-bold mb-3">2</div>
              <h3 className="font-display font-semibold text-lg mb-2">Manual Recording</h3>
              <p className="text-muted-foreground text-sm">
                Admin records challenge completions with scores, notes, and optional proof links.
              </p>
            </div>
            <div>
              <div className="w-8 h-8 rounded-full gradient-rust flex items-center justify-center text-white font-display font-bold mb-3">3</div>
              <h3 className="font-display font-semibold text-lg mb-2">Track Progress</h3>
              <p className="text-muted-foreground text-sm">
                View daily, weekly, and monthly leaderboards. Check player and clan profiles for trends.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}