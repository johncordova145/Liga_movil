/// <reference types="jest" />
import { calculateStandings } from '../services/standingsService';
import {
  applyPlayoffResult,
  buildInitialPlayoffBracket,
  summarizeBracket,
} from '../services/playoffService';
import { calculateLeaders } from '../services/leadersService';
import { parsePlayersCsv } from '../services/csvImportService';
import { SEED_MATCHES, SEED_PLAYERS, SEED_STATS, SEED_TEAMS } from '../data/seedData';

describe('Liga Basquetbol Abancay - Reglas de Negocio', () => {
  it('calcula correctamente la tabla FIBA (2 pts victoria, 1 pt derrota, desempate DIF/PF)', () => {
    const standings = calculateStandings(SEED_TEAMS, SEED_MATCHES, 'hombres');
    expect(standings.length).toBe(4);
    expect(standings[0].equipo).toBe('Guerreros del Ampay');
    expect(standings[0].pj).toBe(2);
    expect(standings[0].pg).toBe(2);
    expect(standings[0].puntos).toBe(4);
    expect(standings[0].dif).toBe(30);
  });

  it('genera Playoffs Top 4 (1v4, 2v3), prohíbe empates y avanza a Final y Tercer Puesto', () => {
    const bracket = buildInitialPlayoffBracket(SEED_TEAMS, SEED_MATCHES);
    expect(bracket).toHaveLength(4);

    const sf1 = bracket.find((m) => m.round === 'semifinal' && m.bracketPosition === 1)!;
    const sf2 = bracket.find((m) => m.round === 'semifinal' && m.bracketPosition === 2)!;

    expect(() => applyPlayoffResult(bracket, sf1.id, 70, 70)).toThrow(
      /no existen empates/i
    );

    let updated = applyPlayoffResult(bracket, sf1.id, 88, 72);
    updated = applyPlayoffResult(updated, sf2.id, 80, 75);

    const finalMatch = updated.find((m) => m.round === 'final')!;
    const thirdMatch = updated.find((m) => m.round === 'third_place')!;

    expect(finalMatch.status).toBe('scheduled');
    expect(finalMatch.homeTeamId).toBe(sf1.homeTeamId);
    expect(finalMatch.awayTeamId).toBe(sf2.homeTeamId);
    expect(thirdMatch.homeTeamId).toBe(sf1.awayTeamId);

    updated = applyPlayoffResult(updated, finalMatch.id, 92, 85);
    const summary = summarizeBracket(updated, SEED_TEAMS, SEED_MATCHES);
    expect(summary.champion?.id).toBe(sf1.homeTeamId);
    expect(summary.runnerUp?.id).toBe(sf2.homeTeamId);
  });

  it('calcula Top 10 de líderes por promedio (PPP, RPP, APP)', () => {
    const leaders = calculateLeaders(
      SEED_STATS,
      SEED_PLAYERS,
      SEED_TEAMS,
      SEED_MATCHES,
      'points',
      'all',
      10
    );
    expect(leaders.length).toBeGreaterThan(0);
    expect(leaders[0].avgStat).toBeGreaterThanOrEqual(leaders[1].avgStat);
  });

  it('valida importación CSV rechazando dorsales duplicados y posiciones inválidas', () => {
    const csv = [
      'first_name,last_name,jersey_number,position,height_cm,birthdate',
      'Pedro,Soto,99,base,180,2002-05-10',
      'Duplicado,Dorsal,4,escolta,182,2001-01-01',
      'Mala,Posicion,55,portero,175,2003-02-02',
    ].join('\n');

    const result = parsePlayersCsv(
      csv,
      'team-guerreros',
      SEED_PLAYERS.filter((p) => p.teamId === 'team-guerreros')
    );

    expect(result.validPlayers).toHaveLength(1);
    expect(result.validPlayers[0].firstName).toBe('Pedro');
    expect(result.errors).toHaveLength(2);
  });
});
