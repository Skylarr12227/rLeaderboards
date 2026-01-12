import { useMemo } from 'react';
import { useParams, Link } from 'wouter';
import { format, subDays, parseISO } from 'date-fns';
import { Shield, Users, Calendar, Trophy, TrendingUp, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';
import { getClanDailyScore, getClanScoreInRange, getPlayerDailyScore, getMonthRange } from '@/lib/data';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function ClanProfile() {
  const { id } = useParams<{ id: string }>();
  const { players, clans, challenges } = useAppStore();
  
  const clan = clans.find(c => c.id === id);
  const members = players.filter(p => p.clanId === id);
  
  const chartData = useMemo(() => {
    if (!clan) return [];
    const data = [];
    for (let i = 13; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      const score = getClanDailyScore(challenges, clan.id, date);
      data.push({
        date: format(parseISO(date), 'MMM d'),
        score,
      });
    }
    return data;
  }, [clan, challenges]);

  const memberPerformance = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return members
      .map(m => ({
        ...m,
        todayScore: getPlayerDailyScore(challenges, m.id, today),
      }))
      .sort((a, b) => b.todayScore - a.todayScore);
  }, [members, challenges]);

  const recentChallenges = useMemo(() => {
    if (!clan) return [];
    return challenges
      .filter(c => c.entityId === clan.id && c.entityType === 'clan')
      .sort((a, b) => b.date.localeCompare(a.date) || b.challengeNumber - a.challengeNumber)
      .slice(0, 15);
  }, [clan, challenges]);

  const clanStats = useMemo(() => {
    if (!clan) return { totalScore: 0, bestDay: { date: '', score: 0 }, avgScore: 0 };
    
    const { start, end } = getMonthRange(new Date());
    const totalScore = getClanScoreInRange(challenges, clan.id, start, end);
    
    let bestDay = { date: '', score: 0 };
    const dailyScores: Record<string, number> = {};
    
    challenges
      .filter(c => c.entityId === clan.id && c.entityType === 'clan')
      .forEach(c => {
        dailyScores[c.date] = (dailyScores[c.date] || 0) + c.value;
      });
    
    Object.entries(dailyScores).forEach(([date, score]) => {
      if (score > bestDay.score) {
        bestDay = { date, score };
      }
    });
    
    const daysActive = Object.keys(dailyScores).length;
    const avgScore = daysActive > 0 ? Math.round(totalScore / daysActive) : 0;
    
    return { totalScore, bestDay, avgScore };
  }, [clan, challenges]);

  if (!clan) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-muted-foreground">Clan not found</p>
        <Link href="/leaderboard/clans">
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
      <Link href="/leaderboard/clans">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Leaderboard
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 bg-card/50 border-border/50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-xl bg-accent flex items-center justify-center">
                <Shield className="w-10 h-10 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xl text-accent">[{clan.tag}]</span>
                  <h1 className="font-display text-3xl font-bold text-foreground">{clan.name}</h1>
                </div>
                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{members.length} members</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Created {format(parseISO(clan.createdAt), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-accent font-display">Monthly Total</p>
              <p className="font-display text-3xl font-bold text-accent">{clanStats.totalScore}</p>
            </CardContent>
          </Card>
          <Card className="bg-primary/10 border-primary/20">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-primary font-display">Daily Average</p>
              <p className="font-display text-3xl font-bold text-primary">{clanStats.avgScore}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent" />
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
                    stroke="hsl(var(--accent))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--accent))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Member Performance (Today)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {memberPerformance.map((member, idx) => (
                <Link key={member.id} href={`/player/${member.id}`}>
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? 'gradient-rust text-white' : 'bg-muted text-muted-foreground'
                    }`}>
                      {idx + 1}
                    </div>
                    <span className="flex-1 font-medium truncate">{member.name}</span>
                    <span className="font-display font-bold text-primary">{member.todayScore}</span>
                  </div>
                </Link>
              ))}
              
              {memberPerformance.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No members yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Recent Clan Challenges</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentChallenges.map((challenge) => (
              <div 
                key={challenge.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-display font-bold text-sm">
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
                  <a href={challenge.proofLink} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent/80">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <div className="text-right">
                  <p className="font-display font-bold text-accent">{challenge.value}</p>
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