import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import {
  EmptyState,
  GlassCard,
  StatusBadge,
  TeamBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';

export const MatchDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const { matchId } = route.params as { matchId: string };
  const { matches, teams, players, stats } = useLeague();

  const match = matches.find((m) => m.id === matchId);
  const home = teams.find((t) => t.id === match?.homeTeamId);
  const away = teams.find((t) => t.id === match?.awayTeamId);

  const matchStats = useMemo(() => {
    const map = new Map(
      stats
        .filter((s) => s.gameMatchId === matchId)
        .map((s) => [s.playerId, s])
    );
    return map;
  }, [stats, matchId]);

  if (!match) {
    return (
      <View style={styles.container}>
        <EmptyState title="Partido no encontrado" />
      </View>
    );
  }

  const renderRosterStats = (teamName: string, teamId: string) => {
    const roster = players
      .filter((p) => p.teamId === teamId)
      .sort((a, b) => a.jerseyNumber - b.jerseyNumber);

    return (
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.teamHeader}>{teamName}</Text>
        <View style={styles.thead}>
          <Text style={[styles.th, { flex: 1, textAlign: 'left' }]}>JUGADOR</Text>
          <Text style={[styles.th, { width: 38 }]}>PTS</Text>
          <Text style={[styles.th, { width: 38 }]}>REB</Text>
          <Text style={[styles.th, { width: 38 }]}>AST</Text>
          <Text style={[styles.th, { width: 38 }]}>FLT</Text>
        </View>
        {roster.length === 0 ? (
          <Text style={styles.emptyRoster}>Sin jugadores registrados</Text>
        ) : (
          roster.map((p) => {
            const st = matchStats.get(p.id);
            return (
              <View key={p.id} style={styles.trow}>
                <Text
                  style={[styles.td, { flex: 1, textAlign: 'left' }]}
                  numberOfLines={1}
                >
                  #{p.jerseyNumber} {p.firstName} {p.lastName}
                </Text>
                <Text style={[styles.td, { width: 38, color: COLORS.gold, fontWeight: '800' }]}>
                  {st?.points ?? 0}
                </Text>
                <Text style={[styles.td, { width: 38 }]}>{st?.rebounds ?? 0}</Text>
                <Text style={[styles.td, { width: 38 }]}>{st?.assists ?? 0}</Text>
                <Text style={[styles.td, { width: 38 }]}>{st?.fouls ?? 0}</Text>
              </View>
            );
          })
        )}
      </GlassCard>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={styles.meta}>{match.stage ?? 'Fase Regular'}</Text>
          <StatusBadge status={match.status} />
        </View>

        <View style={styles.scoreboard}>
          <View style={styles.side}>
            <TeamBadge team={home} size={46} />
            <Text style={styles.teamName}>{home?.name ?? 'Local'}</Text>
          </View>
          <Text style={styles.score}>
            {match.status === 'scheduled'
              ? 'VS'
              : `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`}
          </Text>
          <View style={styles.side}>
            <TeamBadge team={away} size={46} />
            <Text style={styles.teamName}>{away?.name ?? 'Visita'}</Text>
          </View>
        </View>

        <Text style={styles.venue}>
          {match.venue ?? 'Coliseo Cerrado de Abancay'} •{' '}
          {new Date(match.playedAt).toLocaleString('es-PE')}
        </Text>
        {match.notes ? <Text style={styles.notes}>{match.notes}</Text> : null}
      </GlassCard>

      <Text style={styles.sectionTitle}>Planilla de Estadísticas (HU-04)</Text>
      {renderRosterStats(home?.name ?? 'Local', match.homeTeamId)}
      {renderRosterStats(away?.name ?? 'Visita', match.awayTeamId)}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  meta: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  scoreboard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  side: { flex: 1, alignItems: 'center', gap: 6 },
  teamName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  score: { color: COLORS.gold, fontSize: 24, fontWeight: '900', minWidth: 80, textAlign: 'center' },
  venue: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  notes: { color: COLORS.primary, fontSize: 12, textAlign: 'center' },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  teamHeader: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
  thead: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 6,
  },
  th: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  trow: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  td: { color: COLORS.textPrimary, fontSize: 12, textAlign: 'center' },
  emptyRoster: { color: COLORS.textMuted, fontSize: 12, paddingVertical: 8 },
});
