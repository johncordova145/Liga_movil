import {
  GameMatch,
  LeaderCategory,
  LeaderRow,
  Player,
  PlayerMatchStat,
  Team,
} from '../types/models';

export const LEADER_META: Record<
  LeaderCategory,
  { label: string; short: string; unit: string }
> = {
  points: { label: 'Puntos', short: 'PTS', unit: 'PPP' },
  rebounds: { label: 'Rebotes', short: 'REB', unit: 'RPP' },
  assists: { label: 'Asistencias', short: 'AST', unit: 'APP' },
};

/**
 * Calcula el Ranking Top 10 de líderes por categoría estadística (HU-05).
 */
export function calculateLeaders(
  stats: PlayerMatchStat[],
  players: Player[],
  teams: Team[],
  matches: GameMatch[],
  category: LeaderCategory = 'points',
  selectedStage = 'all',
  limit = 10
): LeaderRow[] {
  const matchMap = new Map(matches.map((m) => [m.id, m]));
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const teamMap = new Map(teams.map((t) => [t.id, t]));

  const aggregated = new Map<
    string,
    { matchIds: Set<string>; totalStat: number; teamId: string }
  >();

  for (const row of stats) {
    const match = matchMap.get(row.gameMatchId);
    if (!match) continue;
    if (selectedStage !== 'all' && selectedStage !== '') {
      if ((match.stage ?? '') !== selectedStage) continue;
    }

    const entry = aggregated.get(row.playerId) ?? {
      matchIds: new Set<string>(),
      totalStat: 0,
      teamId: row.teamId,
    };

    entry.matchIds.add(row.gameMatchId);
    entry.totalStat += Number(row[category] ?? 0);
    aggregated.set(row.playerId, entry);
  }

  const leaders: LeaderRow[] = [];

  for (const [playerId, agg] of aggregated.entries()) {
    if (agg.totalStat <= 0) continue;
    const player = playerMap.get(playerId);
    const team = teamMap.get(player?.teamId ?? agg.teamId);
    if (!player || !team) continue;

    const gamesPlayed = agg.matchIds.size;
    const avgStat = Math.round((agg.totalStat / gamesPlayed) * 10) / 10;

    leaders.push({
      playerId,
      playerName: `${player.firstName} ${player.lastName}`.trim(),
      teamId: team.id,
      teamName: team.name,
      jerseyNumber: player.jerseyNumber,
      position: player.position,
      gamesPlayed,
      totalStat: agg.totalStat,
      avgStat,
    });
  }

  return leaders
    .sort((a, b) => {
      if (b.avgStat !== a.avgStat) return b.avgStat - a.avgStat;
      return b.totalStat - a.totalStat;
    })
    .slice(0, limit);
}

export function extractAvailableStages(matches: GameMatch[]): string[] {
  const set = new Set<string>();
  for (const m of matches) {
    if (m.stage && m.stage.trim() !== '') {
      set.add(m.stage.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
