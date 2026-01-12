import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { format, subDays } from 'date-fns';
import { Users, Search, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppStore } from '@/lib/store';
import { getPlayerDailyScore, getPlayerScoreInRange, getWeekRange, getMonthRange } from '@/lib/data';

type TimeRange = 'daily' | 'weekly' | 'monthly';

export default function PlayerLeaderboard() {
  const { players, clans, challenges } = useAppStore();
  const [timeRange, setTimeRange] = useState<TimeRange>('daily');
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const leaderboard = useMemo(() => {
    const date = new Date(selectedDate);
    
    return players
      .map(player => {
        let score = 0;
        let previousScore = 0;
        
        if (timeRange === 'daily') {
          score = getPlayerDailyScore(challenges, player.id, selectedDate);
          previousScore = getPlayerDailyScore(challenges, player.id, format(subDays(date, 1), 'yyyy-MM-dd'));
        } else if (timeRange === 'weekly') {
          const { start, end } = getWeekRange(date);
          const prevWeek = getWeekRange(subDays(start, 1));
          score = getPlayerScoreInRange(challenges, player.id, start, end);
          previousScore = getPlayerScoreInRange(challenges, player.id, prevWeek.start, prevWeek.end);
        } else {
          const { start, end } = getMonthRange(date);
          const prevMonth = getMonthRange(subDays(start, 1));
          score = getPlayerScoreInRange(challenges, player.id, start, end);
          previousScore = getPlayerScoreInRange(challenges, player.id, prevMonth.start, prevMonth.end);
        }
        
        const clan = clans.find(c => c.id === player.clanId);
        const trend = score - previousScore;
        
        return { ...player, score, previousScore, trend, clanName: clan?.name, clanTag: clan?.tag };
      })
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || 
                   p.clanTag?.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.score - a.score);
  }, [players, clans, challenges, timeRange, selectedDate, search]);

  const getRangeLabel = () => {
    const date = new Date(selectedDate);
    if (timeRange === 'daily') return format(date, 'MMMM d, yyyy');
    if (timeRange === 'weekly') {
      const { start, end } = getWeekRange(date);
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
    }
    return format(date, 'MMMM yyyy');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Player Leaderboard
          </h1>
          <p className="text-muted-foreground mt-1">{getRangeLabel()}</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
            <SelectTrigger className="w-32" data-testid="select-timerange">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-10 w-40"
              data-testid="input-date"
            />
          </div>
        </div>
      </div>

      <Card className="bg-card/50 border-border/50 mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search players or clans..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {leaderboard.map((player, idx) => (
          <Link key={player.id} href={`/player/${player.id}`}>
            <Card 
              className={`bg-card/50 border-border/50 hover:border-primary/30 hover:bg-card/80 transition-all cursor-pointer group ${
                idx < 3 ? 'border-l-4' : ''
              } ${idx === 0 ? 'border-l-primary' : idx === 1 ? 'border-l-zinc-400' : idx === 2 ? 'border-l-amber-700' : ''}`}
              data-testid={`row-player-${player.id}`}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-display font-bold text-xl ${
                  idx === 0 ? 'gradient-rust text-white' : 
                  idx === 1 ? 'bg-zinc-400 text-zinc-900' : 
                  idx === 2 ? 'bg-amber-700 text-white' : 
                  'bg-muted text-muted-foreground'
                }`}>
                  {idx + 1}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-lg text-foreground group-hover:text-primary transition-colors truncate">
                    {player.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {player.clanTag ? `[${player.clanTag}] ${player.clanName}` : 'No Clan'}
                  </p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-1 text-sm ${
                    player.trend > 0 ? 'text-green-500' : player.trend < 0 ? 'text-red-500' : 'text-muted-foreground'
                  }`}>
                    {player.trend > 0 ? <TrendingUp className="w-4 h-4" /> : 
                     player.trend < 0 ? <TrendingDown className="w-4 h-4" /> : 
                     <Minus className="w-4 h-4" />}
                    <span>{player.trend > 0 ? '+' : ''}{player.trend}</span>
                  </div>
                  
                  <div className="text-right min-w-[80px]">
                    <p className="font-display text-2xl font-bold text-primary">{player.score}</p>
                    <p className="text-xs text-muted-foreground">points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
        
        {leaderboard.length === 0 && (
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No players found matching your search.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}