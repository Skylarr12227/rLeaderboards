import { useMemo } from 'react';
import { useParams, Link } from 'wouter';
import { format, subDays, parseISO } from 'date-fns';
import { User, Shield, Calendar, Trophy, TrendingUp, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';
import { getPlayerDailyScore, getPlayerScoreInRange, getMonthRange } from '@/lib/data';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function PlayerProfile() {
  const { id } = useParams<{ id: string }>();
  const { players, clans, challenges, stats } = useAppStore();
  
  const player = players.find(p => p.id === id);
  const clan = player?.clanId ? clans.find(c => c.id === player.clanId) : null;
  
  const chartData = useMemo(() => {
    if (!player) return [];
    const data = [];
    for (let i = 13; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      const score = getPlayerDailyScore(challenges, player.id, date);
      data.push({
        date: format(parseISO(date), 'MMM d'),
        score,
      });
    }
    return data;
  }, [player, challenges]);

  const recentChallenges = useMemo(() => {
    if (!player) return [];
    return challenges
      .filter(c => c.entityId === player.id && c.entityType === 'player')
      .sort((a, b) => b.date.localeCompare(a.date) || b.challengeNumber - a.challengeNumber)
      .slice(0, 15);
  }, [player, challenges]);

  const playerStats = useMemo(() => {
    if (!player) return { totalScore: 0, bestDay: { date: '', score: 0 }, avgScore: 0 };
    
    const { start, end } = getMonthRange(new Date());
    const totalScore = getPlayerScoreInRange(challenges, player.id, start, end);
    
    let bestDay = { date: '', score: 0 };
    const dailyScores: Record<string, number> = {};
    
    challenges
      .filter(c => c.entityId === player.id && c.entityType === 'player')
      .forEach(c => {
        dailyScores[c.date] = (dailyScores[c.date] || 0) + c.value;
      });
    
    Object.entries(dailyScores).forEach(([date, score]) => {
      if (score > bestDay.score) {
        bestDay = { date, score };
      }
    });
    
    const daysPlayed = Object.keys(dailyScores).length;
    const avgScore = daysPlayed > 0 ? Math.round(totalScore / daysPlayed) : 0;
    
    return { totalScore, bestDay, avgScore };
  }, [player, challenges]);

  if (!player) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-muted-foreground">Player not found</p>
        <Link href="/leaderboard/players">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Leaderboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/leaderboard/players">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Leaderboard
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 bg-card/50 border-border/50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-xl gradient-rust flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="font-display text-3xl font-bold text-foreground">{player.name}</h1>
                {clan && (
                  <Link href={`/clan/${clan.id}`}>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground hover:text-accent transition-colors cursor-pointer">
                      <Shield className="w-4 h-4" />
                      <span>[{clan.tag}] {clan.name}</span>
                    </div>
                  </Link>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Joined {format(parseISO(player.createdAt), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <Card className="bg-primary/10 border-primary/20">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-primary font-display">Monthly Total</p>
              <p className="font-display text-3xl font-bold text-primary">{playerStats.totalScore}</p>
            </CardContent>
          </Card>
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-accent font-display">Daily Average</p>
              <p className="font-display text-3xl font-bold text-accent">{playerStats.avgScore}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Score Trend (14 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontFamily: 'Oxanium'
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent" />
              Best Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            {playerStats.bestDay.date ? (
              <div className="text-center py-8">
                <p className="font-display text-6xl font-bold text-accent mb-2">{playerStats.bestDay.score}</p>
                <p className="text-muted-foreground">
                  on {format(parseISO(playerStats.bestDay.date), 'MMMM d, yyyy')}
                </p>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Recent Challenges</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentChallenges.map((challenge) => (
              <div 
                key={challenge.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-display font-bold text-sm">
                  {challenge.challengeNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{challenge.name}</p>
                  <p className="text-sm text-muted-foreground">{format(parseISO(challenge.date), 'MMM d, yyyy')}</p>
                </div>
                {challenge.notes && (
                  <p className="hidden sm:block text-sm text-muted-foreground italic truncate max-w-[200px]">{challenge.notes}</p>
                )}
                {challenge.proofLink && (
                  <a href={challenge.proofLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <div className="text-right">
                  <p className="font-display font-bold text-primary">{challenge.value}</p>
                </div>
              </div>
            ))}
            
            {recentChallenges.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No challenges recorded yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}