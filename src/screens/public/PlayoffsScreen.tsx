import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  EmptyState,
  GlassCard,
  LeagueHeader,
  StatusBadge,
  TeamBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { summarizeBracket } from '../../services/playoffService';
import { COLORS } from '../../theme/colors';
import { PLAYOFF_ROUNDS, PlayoffMatch, Team } from '../../types/models';

export const PlayoffsScreen: React.FC = () => {
  const { playoffs, teams, matches, isFirebaseMode } = useLeague();
  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const summary = useMemo(
    () => summarizeBracket(playoffs, teams, matches),
    [playoffs, teams, matches]
  );

  const renderMatchCard = (m: PlayoffMatch) => {
    const home = m.homeTeamId ? teamMap.get(m.homeTeamId) : undefined;
    const away = m.awayTeamId ? teamMap.get(m.awayTeamId) : undefined;

    return (
      <GlassCard key={m.id} style={{ gap: 8 }}>
        <View style={styles.cardHeader}>
          <Text style={styles.roundTag}>
            {PLAYOFF_ROUNDS[m.round]}
            {m.round === 'semifinal' ? ` #${m.bracketPosition}` : ''}
          </Text>
          <StatusBadge status={m.status} />
        </View>

        <View style={styles.teamRow}>
          <View style={styles.teamLeft}>
            <TeamBadge team={home} size={30} />
            <Text style={styles.teamName}>
              {m.homeSeed ? `(${m.homeSeed}°) ` : ''}
              {home?.name ?? 'Por definir'}
            </Text>
          </View>
          <Text
            style={[
              styles.scoreBox,
              m.winnerTeamId && m.winnerTeamId === m.homeTeamId && styles.winnerScore,
            ]}
          >
            {m.homeScore ?? '-'}
          </Text>
        </View>

        <View style={styles.teamRow}>
          <View style={styles.teamLeft}>
            <TeamBadge team={away} size={30} />
            <Text style={styles.teamName}>
              {m.awaySeed ? `(${m.awaySeed}°) ` : ''}
              {away?.name ?? 'Por definir'}
            </Text>
          </View>
          <Text
            style={[
              styles.scoreBox,
              m.winnerTeamId && m.winnerTeamId === m.awayTeamId && styles.winnerScore,
            ]}
          >
            {m.awayScore ?? '-'}
          </Text>
        </View>

        <Text style={styles.meta}>
          {m.venue ?? 'Coliseo Cerrado de Abancay'}
          {m.notes ? ` • ${m.notes}` : ''}
        </Text>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="PLAYOFFS & MACRORREGIONAL"
        subtitle="Campeón y Subcampeón clasifican al Sur"
        isFirebaseMode={isFirebaseMode}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Clasificados al Macrorregional */}
        {summary.champion || summary.runnerUp ? (
          <GlassCard style={styles.macroCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="trophy" size={24} color={COLORS.gold} />
              <Text style={styles.macroTitle}>
                Clasificados al Torneo Macrorregional Sur
              </Text>
            </View>
            {summary.champion ? (
              <Text style={styles.champText}>
                1° Campeón: {summary.champion.name}
              </Text>
            ) : null}
            {summary.runnerUp ? (
              <Text style={styles.runnerText}>
                2° Subcampeón: {summary.runnerUp.name}
              </Text>
            ) : null}
          </GlassCard>
        ) : null}

        {/* Top 4 Seeds actuales */}
        <GlassCard style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Top 4 Actual (Tabla FIBA)</Text>
          {summary.topSeeds.map((t: Team, i: number) => (
            <View key={t.id} style={styles.seedRow}>
              <Text style={styles.seedPos}>{i + 1}°</Text>
              <TeamBadge team={t} size={26} />
              <Text style={styles.seedName}>{t.name}</Text>
              <Text style={styles.seedCat}>{t.category.toUpperCase()}</Text>
            </View>
          ))}
        </GlassCard>

        {playoffs.length === 0 ? (
          <EmptyState
            icon="git-network-outline"
            title="Llaves de Playoffs aún no generadas"
            description="Un administrador puede generar el cuadro 1° vs 4° y 2° vs 3° desde el Panel Admin."
          />
        ) : (
          <>
            <Text style={styles.sectionTitle}>Semifinales</Text>
            {summary.semifinals.map(renderMatchCard)}

            {summary.thirdPlace ? (
              <>
                <Text style={styles.sectionTitle}>Tercer Puesto</Text>
                {renderMatchCard(summary.thirdPlace)}
              </>
            ) : null}

            {summary.final ? (
              <>
                <Text style={styles.sectionTitle}>Gran Final (Cupos Macrorregional)</Text>
                {renderMatchCard(summary.final)}
              </>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  macroCard: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(250, 204, 21, 0.12)',
    gap: 6,
  },
  macroTitle: { color: COLORS.gold, fontSize: 14, fontWeight: '800', flex: 1 },
  champText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  runnerText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800', marginTop: 4 },
  seedRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  seedPos: { color: COLORS.gold, fontWeight: '900', width: 24 },
  seedName: { color: COLORS.textPrimary, fontWeight: '700', flex: 1 },
  seedCat: { color: COLORS.textMuted, fontSize: 11 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundTag: { color: COLORS.primary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  teamRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  teamLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  teamName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700', flex: 1 },
  scoreBox: {
    minWidth: 36,
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '800',
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  winnerScore: { color: COLORS.gold, borderWidth: 1, borderColor: COLORS.gold },
  meta: { color: COLORS.textMuted, fontSize: 11 },
});
