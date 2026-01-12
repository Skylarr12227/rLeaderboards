import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  Player, 
  Clan, 
  DailyChallenge, 
  StatEntry,
  initialPlayers,
  initialClans,
  initialChallenges,
  initialStats
} from './data';

interface AppState {
  isAdmin: boolean;
  players: Player[];
  clans: Clan[];
  challenges: DailyChallenge[];
  stats: StatEntry[];
  
  login: (password: string) => boolean;
  logout: () => void;
  
  addPlayer: (player: Omit<Player, 'id' | 'createdAt'>) => void;
  updatePlayer: (id: string, data: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  
  addClan: (clan: Omit<Clan, 'id' | 'createdAt'>) => void;
  updateClan: (id: string, data: Partial<Clan>) => void;
  deleteClan: (id: string) => void;
  
  addChallenge: (challenge: Omit<DailyChallenge, 'id'>) => void;
  updateChallenge: (id: string, data: Partial<DailyChallenge>) => void;
  deleteChallenge: (id: string) => void;
  
  addStat: (stat: Omit<StatEntry, 'id'>) => void;
  updateStat: (id: string, data: Partial<StatEntry>) => void;
  deleteStat: (id: string) => void;
  
  exportData: () => string;
  importData: (json: string) => boolean;
  resetData: () => void;
}

const ADMIN_PASSWORD = 'rustempires2024';

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAdmin: false,
      players: initialPlayers,
      clans: initialClans,
      challenges: initialChallenges,
      stats: initialStats,
      
      login: (password: string) => {
        if (password === ADMIN_PASSWORD) {
          set({ isAdmin: true });
          return true;
        }
        return false;
      },
      
      logout: () => set({ isAdmin: false }),
      
      addPlayer: (player) => {
        const newPlayer: Player = {
          ...player,
          id: generateId(),
          createdAt: new Date().toISOString().split('T')[0],
        };
        set((state) => ({ players: [...state.players, newPlayer] }));
      },
      
      updatePlayer: (id, data) => {
        set((state) => ({
          players: state.players.map((p) => (p.id === id ? { ...p, ...data } : p)),
        }));
      },
      
      deletePlayer: (id) => {
        set((state) => ({
          players: state.players.filter((p) => p.id !== id),
          challenges: state.challenges.filter((c) => !(c.entityId === id && c.entityType === 'player')),
          stats: state.stats.filter((s) => !(s.entityId === id && s.entityType === 'player')),
        }));
      },
      
      addClan: (clan) => {
        const newClan: Clan = {
          ...clan,
          id: generateId(),
          createdAt: new Date().toISOString().split('T')[0],
        };
        set((state) => ({ clans: [...state.clans, newClan] }));
      },
      
      updateClan: (id, data) => {
        set((state) => ({
          clans: state.clans.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },
      
      deleteClan: (id) => {
        set((state) => ({
          clans: state.clans.filter((c) => c.id !== id),
          players: state.players.map((p) => (p.clanId === id ? { ...p, clanId: null } : p)),
          challenges: state.challenges.filter((c) => !(c.entityId === id && c.entityType === 'clan')),
        }));
      },
      
      addChallenge: (challenge) => {
        const newChallenge: DailyChallenge = {
          ...challenge,
          id: generateId(),
        };
        set((state) => ({ challenges: [...state.challenges, newChallenge] }));
      },
      
      updateChallenge: (id, data) => {
        set((state) => ({
          challenges: state.challenges.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }));
      },
      
      deleteChallenge: (id) => {
        set((state) => ({
          challenges: state.challenges.filter((c) => c.id !== id),
        }));
      },
      
      addStat: (stat) => {
        const newStat: StatEntry = {
          ...stat,
          id: generateId(),
        };
        set((state) => ({ stats: [...state.stats, newStat] }));
      },
      
      updateStat: (id, data) => {
        set((state) => ({
          stats: state.stats.map((s) => (s.id === id ? { ...s, ...data } : s)),
        }));
      },
      
      deleteStat: (id) => {
        set((state) => ({
          stats: state.stats.filter((s) => s.id !== id),
        }));
      },
      
      exportData: () => {
        const { players, clans, challenges, stats } = get();
        return JSON.stringify({ players, clans, challenges, stats }, null, 2);
      },
      
      importData: (json: string) => {
        try {
          const data = JSON.parse(json);
          if (data.players && data.clans && data.challenges && data.stats) {
            set({
              players: data.players,
              clans: data.clans,
              challenges: data.challenges,
              stats: data.stats,
            });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },
      
      resetData: () => {
        set({
          players: initialPlayers,
          clans: initialClans,
          challenges: initialChallenges,
          stats: initialStats,
        });
      },
    }),
    {
      name: 'rust-empires-storage',
    }
  )
);