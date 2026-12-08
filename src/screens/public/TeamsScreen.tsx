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
import { Ionicons } from '@expo/vector-icons';
import {
  EmptyState,
  FilterChips,
  GlassCard,
  LeagueHeader,
  TeamBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';
import { CALENDAR_CATEGORIES, TEAM_CATEGORIES } from '../../types/models';

export const TeamsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { teams, players, isFirebaseMode } = useLeague();
  const [category, setCategory] = useState('todos');

  const playerCountByTeam = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of players) {
      map.set(p.teamId, (map.get(p.teamId) ?? 0) + 1);
    }
    return map;
  }, [players]);

  const filtered = useMemo(
    () =>
      teams
        .filter((t) => category === 'todos' || t.category === category)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [teams, category]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="EQUIPOS Y PLANTILLAS"
        subtitle={`${teams.length} clubes inscritos`}
        isFirebaseMode={isFirebaseMode}
      />

      <View style={styles.filterBar}>
        <FilterChips
          selected={category}
          onSelect={setCategory}
          options={Object.entries(CALENDAR_CATEGORIES).map(([key, label]) => ({
            key,
            label,
          }))}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {filtered.length === 0 ? (
          <EmptyState title="No hay equipos en esta categoría" />
        ) : (
          filtered.map((t) => (
            <TouchableOpacity
              key={t.id}
              onPress={() => navigation.navigate('TeamDetail', { teamId: t.id })}
            >
              <GlassCard style={styles.card}>
                <TeamBadge team={t} size={46} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.name}>{t.name}</Text>
                  <Text style={styles.sub}>
                    {TEAM_CATEGORIES[t.category]} • {t.zone ?? 'General'} • {t.city}
                  </Text>
                  <Text style={styles.coach}>
                    DT: {t.coach || 'Por asignar'} •{' '}
                    {playerCountByTeam.get(t.id) ?? 0} jugadores
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.textSecondary}
                />
              </GlassCard>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  filterBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  scroll: { padding: 16, gap: 10, paddingBottom: 32 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  sub: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  coach: { color: COLORS.textSecondary, fontSize: 12 },
});
