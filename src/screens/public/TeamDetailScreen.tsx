import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { EmptyState, GlassCard, TeamBadge } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';
import { PLAYER_POSITIONS, TEAM_CATEGORIES } from '../../types/models';

export const TeamDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const { teamId } = route.params as { teamId: string };
  const { teams, players } = useLeague();

  const team = teams.find((t) => t.id === teamId);
  const roster = useMemo(
    () =>
      players
        .filter((p) => p.teamId === teamId)
        .sort((a, b) => a.jerseyNumber - b.jerseyNumber),
    [players, teamId]
  );

  if (!team) {
    return (
      <View style={styles.container}>
        <EmptyState title="Equipo no encontrado" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={styles.hero}>
        <TeamBadge team={team} size={64} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.title}>{team.name}</Text>
          <Text style={styles.meta}>
            {team.code} • {TEAM_CATEGORIES[team.category]} • {team.zone ?? 'Zona A'}
          </Text>
          <Text style={styles.sub}>
            Ciudad: {team.city} | DT: {team.coach || 'No registrado'}
            {team.founded ? ` | Fundado: ${team.founded}` : ''}
          </Text>
        </View>
      </GlassCard>

      <Text style={styles.sectionTitle}>Plantilla Oficial ({roster.length})</Text>

      {roster.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Roster sin jugadores"
          description="El administrador aún no registró jugadores para este club."
        />
      ) : (
        roster.map((p) => (
          <GlassCard key={p.id} style={styles.playerRow}>
            <View style={styles.jerseyBox}>
              <Text style={styles.jerseyText}>#{p.jerseyNumber}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.playerName}>
                {p.firstName} {p.lastName}
              </Text>
              <Text style={styles.playerMeta}>
                {PLAYER_POSITIONS[p.position]}
                {p.heightCm ? ` • ${p.heightCm} cm` : ''}
                {p.birthdate ? ` • Nac: ${p.birthdate}` : ''}
              </Text>
            </View>
          </GlassCard>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  meta: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  sub: { color: COLORS.textSecondary, fontSize: 12 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800', marginTop: 4 },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  jerseyBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jerseyText: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  playerName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700' },
  playerMeta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
});
