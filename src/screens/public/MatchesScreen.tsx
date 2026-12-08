import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  EmptyState,
  GlassCard,
  LeagueHeader,
  StatusBadge,
  TeamBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';
import { TEAM_CATEGORIES } from '../../types/models';

export const MatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { matches, teams, isFirebaseMode } = useLeague();
  const [selectedOffset, setSelectedOffset] = useState<number | 'all'>('all');

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const days = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 10 }, (_, idx) => {
      const offset = idx - 3;
      const d = new Date(base.getTime() + offset * 86400000);
      return {
        offset,
        iso: d.toISOString().slice(0, 10),
        dayNum: d.getDate(),
        weekday: d.toLocaleDateString('es-PE', { weekday: 'short' }).toUpperCase(),
      };
    });
  }, []);

  const filteredMatches = useMemo(() => {
    const sorted = [...matches].sort((a, b) => a.playedAt.localeCompare(b.playedAt));
    if (selectedOffset === 'all') return sorted;
    const targetIso = days.find((d) => d.offset === selectedOffset)?.iso;
    return targetIso
      ? sorted.filter((m) => m.playedAt.slice(0, 10) === targetIso)
      : sorted;
  }, [matches, selectedOffset, days]);

  const liveCount = matches.filter((m) => m.status === 'live').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="PARTIDOS"
        subtitle={
          liveCount > 0 ? `${liveCount} en vivo ahora` : 'Resultados y programación'
        }
        isFirebaseMode={isFirebaseMode}
      />

      {/* Selector horizontal de días (-3 a +6) */}
      <View style={styles.daysBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
        >
          <TouchableOpacity
            onPress={() => setSelectedOffset('all')}
            style={[
              styles.dayPill,
              selectedOffset === 'all' && styles.dayPillActive,
            ]}
          >
            <Text
              style={[
                styles.dayWeek,
                selectedOffset === 'all' && { color: '#1C0D06' },
              ]}
            >
              TODOS
            </Text>
            <Text
              style={[
                styles.dayNum,
                selectedOffset === 'all' && { color: '#1C0D06' },
              ]}
            >
              {matches.length}
            </Text>
          </TouchableOpacity>
          {days.map((d) => {
            const active = selectedOffset === d.offset;
            return (
              <TouchableOpacity
                key={d.iso}
                onPress={() => setSelectedOffset(d.offset)}
                style={[styles.dayPill, active && styles.dayPillActive]}
              >
                <Text style={[styles.dayWeek, active && { color: '#1C0D06' }]}>
                  {d.weekday}
                </Text>
                <Text style={[styles.dayNum, active && { color: '#1C0D06' }]}>
                  {d.dayNum}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {filteredMatches.length === 0 ? (
          <EmptyState
            title="Sin partidos para esta fecha"
            description="Selecciona otro día o visualiza todos los encuentros."
          />
        ) : (
          filteredMatches.map((m) => {
            const home = teamMap.get(m.homeTeamId);
            const away = teamMap.get(m.awayTeamId);
            const dt = new Date(m.playedAt);
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => navigation.navigate('MatchDetail', { matchId: m.id })}
              >
                <GlassCard style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.meta}>
                      {TEAM_CATEGORIES[home?.category ?? 'hombres']} •{' '}
                      {m.stage ?? 'Fase Regular'}
                    </Text>
                    <StatusBadge status={m.status} />
                  </View>

                  <View style={styles.matchup}>
                    <View style={styles.side}>
                      <TeamBadge team={home} size={38} />
                      <Text style={styles.teamName} numberOfLines={2}>
                        {home?.name ?? 'Local'}
                      </Text>
                    </View>
                    <View style={styles.centerScore}>
                      <Text style={styles.score}>
                        {m.status === 'scheduled'
                          ? 'VS'
                          : `${m.homeScore ?? 0} - ${m.awayScore ?? 0}`}
                      </Text>
                      <Text style={styles.timeText}>
                        {dt.toLocaleDateString('es-PE')} •{' '}
                        {dt.toLocaleTimeString('es-PE', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                    <View style={[styles.side, { alignItems: 'flex-end' }]}>
                      <TeamBadge team={away} size={38} />
                      <Text
                        style={[styles.teamName, { textAlign: 'right' }]}
                        numberOfLines={2}
                      >
                        {away?.name ?? 'Visita'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.venue}>
                    Sede: {m.venue ?? 'Coliseo Cerrado de Abancay'} • Toca para ver
                    planilla
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  daysBar: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgSurface,
  },
  dayPill: {
    minWidth: 54,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  dayPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayWeek: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  dayNum: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800', marginTop: 2 },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  matchup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  side: { flex: 1, gap: 6 },
  teamName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  centerScore: { alignItems: 'center', minWidth: 92 },
  score: { color: COLORS.gold, fontSize: 20, fontWeight: '900' },
  timeText: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  venue: { color: COLORS.textMuted, fontSize: 11 },
});
