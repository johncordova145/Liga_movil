import { GameMatch, PlayoffMatch, Team } from '../types/models';
import { calculateStandings } from './standingsService';

export interface PlayoffBracketSummary {
  semifinals: PlayoffMatch[];
  thirdPlace: PlayoffMatch | null;
  final: PlayoffMatch | null;
  champion: Team | null;
  runnerUp: Team | null;
  topSeeds: Team[];
}

export function getTopQualifiedTeams(
  teams: Team[],
  matches: GameMatch[],
  limit = 4
): Team[] {
  const standings = calculateStandings(teams, matches, 'todos');
  const ordered: Team[] = [];

  for (const row of standings) {
    const team = teams.find((t) => t.id === row.teamId);
    if (team && !ordered.some((o) => o.id === team.id)) {
      ordered.push(team);
    }
    if (ordered.length >= limit) break;
  }

  if (ordered.length < limit) {
    for (const t of teams) {
      if (!ordered.some((o) => o.id === t.id)) {
        ordered.push(t);
      }
      if (ordered.length >= limit) break;
    }
  }

  return ordered;
}

/**
 * Genera el cuadro oficial de Playoffs Top 4 FIBA (HU-02):
 * Semifinal 1: 1° vs 4° | Semifinal 2: 2° vs 3° | Tercer Puesto | Gran Final.
 */
export function buildInitialPlayoffBracket(
  teams: Team[],
  matches: GameMatch[]
): PlayoffMatch[] {
  const topTeams = getTopQualifiedTeams(teams, matches, 4);
  if (topTeams.length < 4) {
    throw new Error('Se requieren al menos 4 equipos registrados para generar los Playoffs.');
  }

  const now = Date.now();
  const semiDate = new Date(now + 2 * 86400000);
  semiDate.setHours(18, 0, 0, 0);
  const semi2Date = new Date(semiDate.getTime() + 2 * 3600000);

  const finalDay = new Date(now + 5 * 86400000);
  finalDay.setHours(18, 0, 0, 0);
  const grandFinalDate = new Date(finalDay.getTime() + 2 * 3600000);

  return [
    {
      id: 'playoff-sf-1',
      round: 'semifinal',
      bracketPosition: 1,
      homeSeed: 1,
      awaySeed: 4,
      homeTeamId: topTeams[0].id,
      awayTeamId: topTeams[3].id,
      playedAt: semiDate.toISOString(),
      venue: 'Coliseo Cerrado de Abancay',
      status: 'scheduled',
      homeScore: null,
      awayScore: null,
      winnerTeamId: null,
      notes: null,
    },
    {
      id: 'playoff-sf-2',
      round: 'semifinal',
      bracketPosition: 2,
      homeSeed: 2,
      awaySeed: 3,
      homeTeamId: topTeams[1].id,
      awayTeamId: topTeams[2].id,
      playedAt: semi2Date.toISOString(),
      venue: 'Coliseo Cerrado de Abancay',
      status: 'scheduled',
      homeScore: null,
      awayScore: null,
      winnerTeamId: null,
      notes: null,
    },
    {
      id: 'playoff-third',
      round: 'third_place',
      bracketPosition: 1,
      homeSeed: null,
      awaySeed: null,
      homeTeamId: null,
      awayTeamId: null,
      playedAt: finalDay.toISOString(),
      venue: 'Coliseo Cerrado de Abancay',
      status: 'pending',
      homeScore: null,
      awayScore: null,
      winnerTeamId: null,
      notes: null,
    },
    {
      id: 'playoff-final',
      round: 'final',
      bracketPosition: 1,
      homeSeed: null,
      awaySeed: null,
      homeTeamId: null,
      awayTeamId: null,
      playedAt: grandFinalDate.toISOString(),
      venue: 'Coliseo Cerrado de Abancay',
      status: 'pending',
      homeScore: null,
      awayScore: null,
      winnerTeamId: null,
      notes: null,
    },
  ];
}

/**
 * Registra el marcador de un cruce de Playoff sin permitir empates y avanza
 * automáticamente ganadores a la Gran Final y perdedores al Tercer Puesto.
 */
export function applyPlayoffResult(
  bracket: PlayoffMatch[],
  matchId: string,
  homeScore: number,
  awayScore: number,
  notes?: string | null,
  playedAt?: string | null,
  venue?: string | null
): PlayoffMatch[] {
  const target = bracket.find((m) => m.id === matchId);
  if (!target) {
    throw new Error('Partido de playoff no encontrado.');
  }
  if (!target.homeTeamId || !target.awayTeamId) {
    throw new Error('Aún no están definidos ambos equipos para este cruce.');
  }
  if (homeScore === awayScore) {
    throw new Error('En Playoffs FIBA no existen empates. Debe haber un ganador tras prórroga.');
  }

  const winnerId = homeScore > awayScore ? target.homeTeamId : target.awayTeamId;
  const loserId = homeScore > awayScore ? target.awayTeamId : target.homeTeamId;
  const winnerSeed = homeScore > awayScore ? target.homeSeed ?? null : target.awaySeed ?? null;
  const loserSeed = homeScore > awayScore ? target.awaySeed ?? null : target.homeSeed ?? null;

  return bracket.map((m) => {
    if (m.id === matchId) {
      return {
        ...m,
        homeScore,
        awayScore,
        winnerTeamId: winnerId,
        notes: notes ?? m.notes ?? null,
        playedAt: playedAt || m.playedAt || null,
        venue: venue || m.venue || null,
        status: 'finished',
      };
    }

    if (target.round === 'semifinal' && m.round === 'final') {
      const updated: PlayoffMatch = { ...m };
      if (target.bracketPosition === 1) {
        updated.homeTeamId = winnerId;
        updated.homeSeed = winnerSeed;
      } else {
        updated.awayTeamId = winnerId;
        updated.awaySeed = winnerSeed;
      }
      if (updated.homeTeamId && updated.awayTeamId && updated.status === 'pending') {
        updated.status = 'scheduled';
      }
      return updated;
    }

    if (target.round === 'semifinal' && m.round === 'third_place') {
      const updated: PlayoffMatch = { ...m };
      if (target.bracketPosition === 1) {
        updated.homeTeamId = loserId;
        updated.homeSeed = loserSeed;
      } else {
        updated.awayTeamId = loserId;
        updated.awaySeed = loserSeed;
      }
      if (updated.homeTeamId && updated.awayTeamId && updated.status === 'pending') {
        updated.status = 'scheduled';
      }
      return updated;
    }

    return m;
  });
}

export function summarizeBracket(
  bracket: PlayoffMatch[],
  teams: Team[],
  matches: GameMatch[]
): PlayoffBracketSummary {
  const semifinals = bracket
    .filter((m) => m.round === 'semifinal')
    .sort((a, b) => a.bracketPosition - b.bracketPosition);
  const thirdPlace = bracket.find((m) => m.round === 'third_place') ?? null;
  const final = bracket.find((m) => m.round === 'final') ?? null;

  let champion: Team | null = null;
  let runnerUp: Team | null = null;

  if (final && final.status === 'finished' && final.winnerTeamId) {
    champion = teams.find((t) => t.id === final.winnerTeamId) ?? null;
    const loserId =
      final.winnerTeamId === final.homeTeamId ? final.awayTeamId : final.homeTeamId;
    runnerUp = teams.find((t) => t.id === loserId) ?? null;
  }

  return {
    semifinals,
    thirdPlace,
    final,
    champion,
    runnerUp,
    topSeeds: getTopQualifiedTeams(teams, matches, 4),
  };
}
