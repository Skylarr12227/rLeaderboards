import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

export interface Player {
  id: string;
  name: string;
  clanId: string | null;
  createdAt: string;
}

export interface Clan {
  id: string;
  name: string;
  tag: string;
  createdAt: string;
}

export interface DailyChallenge {
  id: string;
  entityId: string;
  entityType: 'player' | 'clan';
  date: string;
  challengeNumber: 1 | 2 | 3;
  name: string;
  value: number;
  notes?: string;
  proofLink?: string;
}

export interface StatEntry {
  id: string;
  entityId: string;
  entityType: 'player' | 'clan';
  date: string;
  key: string;
  value: number;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const today = new Date();
const dateStr = (daysAgo: number) => format(subDays(today, daysAgo), 'yyyy-MM-dd');

export const initialClans: Clan[] = [
  { id: 'clan1', name: 'Iron Legion', tag: 'IRON', createdAt: dateStr(30) },
  { id: 'clan2', name: 'Shadow Wolves', tag: 'WOLF', createdAt: dateStr(25) },
  { id: 'clan3', name: 'Rust Raiders', tag: 'RAID', createdAt: dateStr(20) },
  { id: 'clan4', name: 'The Exiles', tag: 'EXIL', createdAt: dateStr(15) },
];

export const initialPlayers: Player[] = [
  { id: 'p1', name: 'ShadowStrike', clanId: 'clan1', createdAt: dateStr(28) },
  { id: 'p2', name: 'RustLord99', clanId: 'clan1', createdAt: dateStr(27) },
  { id: 'p3', name: 'NightHunter', clanId: 'clan2', createdAt: dateStr(26) },
  { id: 'p4', name: 'IronWolf', clanId: 'clan2', createdAt: dateStr(25) },
  { id: 'p5', name: 'BlazeMaster', clanId: 'clan3', createdAt: dateStr(24) },
  { id: 'p6', name: 'VoidWalker', clanId: 'clan3', createdAt: dateStr(23) },
  { id: 'p7', name: 'StormBreaker', clanId: 'clan4', createdAt: dateStr(22) },
  { id: 'p8', name: 'PhantomX', clanId: 'clan4', createdAt: dateStr(21) },
  { id: 'p9', name: 'SoloWarrior', clanId: null, createdAt: dateStr(20) },
  { id: 'p10', name: 'LoneRaider', clanId: null, createdAt: dateStr(19) },
];

const challengeNames = [
  'Gather 1000 Wood',
  'Kill 5 Players',
  'Raid a Base',
  'Craft 10 Guns',
  'Collect 500 Scrap',
  'Harvest 200 Cloth',
  'Destroy 3 Barrels',
  'Recycle 50 Items',
  'Farm 100 Hemp',
  'Build 20 Walls',
];

function generateChallenges(): DailyChallenge[] {
  const challenges: DailyChallenge[] = [];
  
  for (let day = 0; day < 14; day++) {
    const date = dateStr(day);
    
    initialPlayers.forEach(player => {
      for (let i = 1; i <= 3; i++) {
        challenges.push({
          id: generateId(),
          entityId: player.id,
          entityType: 'player',
          date,
          challengeNumber: i as 1 | 2 | 3,
          name: challengeNames[Math.floor(Math.random() * challengeNames.length)],
          value: Math.floor(Math.random() * 100) + 10,
          notes: Math.random() > 0.7 ? 'Great performance!' : undefined,
        });
      }
    });
    
    initialClans.forEach(clan => {
      for (let i = 1; i <= 3; i++) {
        challenges.push({
          id: generateId(),
          entityId: clan.id,
          entityType: 'clan',
          date,
          challengeNumber: i as 1 | 2 | 3,
          name: challengeNames[Math.floor(Math.random() * challengeNames.length)],
          value: Math.floor(Math.random() * 300) + 50,
          notes: Math.random() > 0.8 ? 'Clan effort!' : undefined,
        });
      }
    });
  }
  
  return challenges;
}

function generateStats(): StatEntry[] {
  const stats: StatEntry[] = [];
  const statKeys = ['kills', 'deaths', 'raids', 'resources'];
  
  for (let day = 0; day < 14; day++) {
    const date = dateStr(day);
    
    initialPlayers.forEach(player => {
      statKeys.forEach(key => {
        if (Math.random() > 0.3) {
          stats.push({
            id: generateId(),
            entityId: player.id,
            entityType: 'player',
            date,
            key,
            value: Math.floor(Math.random() * (key === 'resources' ? 5000 : 50)),
          });
        }
      });
    });
  }
  
  return stats;
}

export const initialChallenges = generateChallenges();
export const initialStats = generateStats();

export function getPlayerDailyScore(challenges: DailyChallenge[], playerId: string, date: string): number {
  return challenges
    .filter(c => c.entityId === playerId && c.entityType === 'player' && c.date === date)
    .reduce((sum, c) => sum + c.value, 0);
}

export function getClanDailyScore(challenges: DailyChallenge[], clanId: string, date: string): number {
  return challenges
    .filter(c => c.entityId === clanId && c.entityType === 'clan' && c.date === date)
    .reduce((sum, c) => sum + c.value, 0);
}

export function getPlayerScoreInRange(challenges: DailyChallenge[], playerId: string, startDate: Date, endDate: Date): number {
  return challenges
    .filter(c => {
      if (c.entityId !== playerId || c.entityType !== 'player') return false;
      const cDate = parseISO(c.date);
      return isWithinInterval(cDate, { start: startDate, end: endDate });
    })
    .reduce((sum, c) => sum + c.value, 0);
}

export function getClanScoreInRange(challenges: DailyChallenge[], clanId: string, startDate: Date, endDate: Date): number {
  return challenges
    .filter(c => {
      if (c.entityId !== clanId || c.entityType !== 'clan') return false;
      const cDate = parseISO(c.date);
      return isWithinInterval(cDate, { start: startDate, end: endDate });
    })
    .reduce((sum, c) => sum + c.value, 0);
}

export function getWeekRange(date: Date) {
  return { start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) };
}

export function getMonthRange(date: Date) {
  return { start: startOfMonth(date), end: endOfMonth(date) };
}