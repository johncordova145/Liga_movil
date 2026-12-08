import { GameMatch, StandingRow, Team, TeamCategory } from '../types/models';

/**
 * Cálculo oficial de Tabla de Posiciones bajo reglas FIBA (HU-01).
 * Victoria = 2 pts | Derrota = 1 pt | Desempate: Puntos -> DIF -> PF.
 */
export function calculateStandings(
  teams: Team[],
  matches: GameMatch[],
  category?: TeamCategory | 'todos' | null
): StandingRow[] {
  const filteredTeams =
    category && category !== 'todos'
      ? teams.filter((t) =>
          t.category.toLowerCase().includes(category.toLowerCase())
        )
      : teams;

  const finishedMatches = matches.filter(
    (m) =>
      m.status === 'finished' &&
      m.homeScore !== null &&
      m.homeScore !== undefined &&
      m.awayScore !== null &&
      m.awayScore !== undefined
  );

  const rows: StandingRow[] = [...filteredTeams]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((team) => {
      let pj = 0;
      let pg = 0;
      let pp = 0;
      let pf = 0;
      let pc = 0;

      for (const match of finishedMatches) {
        const isHome = match.homeTeamId === team.id;
        const isAway = match.awayTeamId === team.id;
        if (!isHome && !isAway) continue;

        pj += 1;
        const scored = isHome ? Number(match.homeScore) : Number(match.awayScore);
        const allowed = isHome ? Number(match.awayScore) : Number(match.homeScore);

        pf += scored;
        pc += allowed;

        if (scored > allowed) {
          pg += 1;
        } else if (scored < allowed) {
          pp += 1;
        }
      }

      const puntos = pg * 2 + pp * 1;
      const dif = pf - pc;

      return {
        teamId: team.id,
        equipo: team.name,
        code: team.code,
        category: team.category,
        zone: team.zone,
        flagUrl: team.flagUrl ?? null,
        pj,
        pg,
        pp,
        pf,
        pc,
        dif,
        puntos,
      };
    });

  return rows.sort((a, b) => {
    if (b.puntos !== a.puntos) return b.puntos - a.puntos;
    if (b.dif !== a.dif) return b.dif - a.dif;
    return b.pf - a.pf;
  });
}
