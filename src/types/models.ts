export type UserRole = 'admin' | 'planillero' | 'user';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type TeamCategory = 'hombres' | 'femenino' | 'u19' | 'u14';

export const TEAM_CATEGORIES: Record<TeamCategory, string> = {
  hombres: 'Hombres',
  femenino: 'Femenino',
  u19: 'U19',
  u14: 'U14',
};

export const CALENDAR_CATEGORIES: Record<string, string> = {
  todos: 'Todos',
  hombres: 'Hombres',
  femenino: 'Femenino',
  u19: 'U19',
  u14: 'U14',
};

export type PlayerPosition = 'base' | 'escolta' | 'alero' | 'ala_pivot' | 'pivot';

export const PLAYER_POSITIONS: Record<PlayerPosition, string> = {
  base: 'Base',
  escolta: 'Escolta',
  alero: 'Alero',
  ala_pivot: 'Ala-pívot',
  pivot: 'Pívot',
};

export type MatchStatus = 'scheduled' | 'live' | 'finished';

export const MATCH_STATUSES: Record<MatchStatus, string> = {
  scheduled: 'Programado',
  live: 'En vivo',
  finished: 'Finalizado',
};

export interface Team {
  id: string;
  name: string;
  code: string; // 3 chars
  category: TeamCategory;
  zone?: string;
  flagUrl?: string | null;
  city: string;
  coach?: string;
  founded?: number | null;
  createdAt?: string;
}

export interface Player {
  id: string;
  teamId: string;
  firstName: string;
  lastName: string;
  jerseyNumber: number;
  position: PlayerPosition;
  heightCm?: number | null;
  birthdate?: string | null; // YYYY-MM-DD
  photoUrl?: string | null;
}

export interface GameMatch {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  playedAt: string; // ISO datetime
  stage?: string | null;
  venue?: string | null;
  status: MatchStatus;
  homeScore?: number | null;
  awayScore?: number | null;
  notes?: string | null;
}

export interface PlayerMatchStat {
  id: string;
  gameMatchId: string;
  playerId: string;
  teamId: string;
  points: number;
  rebounds: number;
  assists: number;
  fouls: number; // 0..5
}

export type PlayoffRound = 'semifinal' | 'third_place' | 'final';
export type PlayoffStatus = 'pending' | 'scheduled' | 'finished';

export const PLAYOFF_ROUNDS: Record<PlayoffRound, string> = {
  semifinal: 'Semifinal',
  third_place: 'Tercer Puesto',
  final: 'Gran Final',
};

export interface PlayoffMatch {
  id: string;
  round: PlayoffRound;
  bracketPosition: number;
  homeSeed?: number | null;
  awaySeed?: number | null;
  homeTeamId?: string | null;
  awayTeamId?: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
  winnerTeamId?: string | null;
  playedAt?: string | null;
  venue?: string | null;
  status: PlayoffStatus;
  notes?: string | null;
}

export interface NewsArticle {
  id: string;
  userId?: string | null;
  authorName?: string | null;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  imageUrl?: string | null;
  publishedAt?: string | null;
  createdAt: string;
}

export interface StandingRow {
  teamId: string;
  equipo: string;
  code: string;
  category: TeamCategory;
  zone?: string;
  flagUrl?: string | null;
  pj: number;
  pg: number;
  pp: number;
  pf: number;
  pc: number;
  dif: number;
  puntos: number;
}

export type LeaderCategory = 'points' | 'rebounds' | 'assists';

export interface LeaderRow {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  jerseyNumber: number;
  position: PlayerPosition;
  gamesPlayed: number;
  totalStat: number;
  avgStat: number;
}
