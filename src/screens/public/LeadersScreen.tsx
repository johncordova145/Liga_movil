import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  EmptyState,
  FilterChips,
  GlassCard,
  LeagueHeader,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import {
  calculateLeaders,
  extractAvailableStages,
  LEADER_META,
} from '../../services/leadersService';
import { COLORS } from '../../theme/colors';
import { LeaderCategory, PLAYER_POSITIONS } from '../../types/models';

export const LeadersScreen: React.FC = () => {
  const { stats, players, teams, matches, isFirebaseMode } = useLeague();
  const [category, setCategory] = useState<LeaderCategory>('points');
  const [stage, setStage] = useState('all');

  const stages = useMemo(() => extractAvailableStages(matches), [matches]);
  const leaders = useMemo(
    () => calculateLeaders(stats, players, teams, matches, category, stage, 10),
    [stats, players, teams, matches, category, stage]
  );

  const meta = LEADER_META[category];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="RANKING DE LÍDERES"
        subtitle="Top 10 por promedio individual (HU-05)"
        isFirebaseMode={isFirebaseMode}
      />

      <View style={styles.filters}>
        <FilterChips
          selected={category}
          onSelect={(k) => setCategory(k as LeaderCategory)}
          options={[
            { key: 'points', label: 'Puntos (PPP)' },
            { key: 'rebounds', label: 'Rebotes (RPP)' },
            { key: 'assists', label: 'Asistencias (APP)' },
          ]}
        />
        {stages.length > 0 ? (
          <FilterChips
            selected={stage}
            onSelect={setStage}
            options={[
              { key: 'all', label: 'Todas las etapas' },
              ...stages.map((s) => ({ key: s, label: s })),
            ]}
          />
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {leaders.length === 0 ? (
          <EmptyState
            icon="podium-outline"
            title="Sin estadísticas registradas"
            description="Carga las planillas de partidos finalizados para ver el Top 10."
          />
        ) : (
          leaders.map((row, idx) => (
            <GlassCard key={row.playerId} style={styles.card}>
              <View
                style={[
                  styles.rankBadge,
                  idx === 0 && { backgroundColor: COLORS.gold },
                ]}
              >
                <Text
                  style={[
                    styles.rankText,
                    idx === 0 && { color: '#0F172A' },
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.playerName}>
                  #{row.jerseyNumber} {row.playerName}
                </Text>
                <Text style={styles.teamSub}>
                  {row.teamName} • {PLAYER_POSITIONS[row.position]} •{' '}
                  {row.gamesPlayed} PJ
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.avgVal}>{row.avgStat}</Text>
                <Text style={styles.unitText}>
                  {meta.unit} ({row.totalStat} {meta.short})
                </Text>
              </View>
            </GlassCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  filters: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: 4,
  },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rankBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
  playerName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  teamSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  avgVal: { color: COLORS.gold, fontSize: 20, fontWeight: '900' },
  unitText: { color: COLORS.textMuted, fontSize: 10 },
});
