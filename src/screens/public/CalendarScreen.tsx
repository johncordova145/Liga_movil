import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  EmptyState,
  FilterChips,
  GlassCard,
  LeagueHeader,
  StatusBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import {
  buildCalendarHtml,
  exportHtmlAsPdfOrPrint,
} from '../../services/reportExportService';
import { COLORS } from '../../theme/colors';
import { CALENDAR_CATEGORIES, MATCH_STATUSES } from '../../types/models';

export const CalendarScreen: React.FC = () => {
  const { matches, teams, isFirebaseMode } = useLeague();
  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [category, setCategory] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const filtered = useMemo(() => {
    const yr = monthCursor.getFullYear();
    const mo = monthCursor.getMonth();

    return matches
      .filter((m) => {
        const dt = new Date(m.playedAt);
        if (dt.getFullYear() !== yr || dt.getMonth() !== mo) return false;
        if (statusFilter !== 'todos' && m.status !== statusFilter) return false;
        if (category !== 'todos') {
          const homeCat = teamMap.get(m.homeTeamId)?.category ?? '';
          if (homeCat !== category) return false;
        }
        return true;
      })
      .sort((a, b) => a.playedAt.localeCompare(b.playedAt));
  }, [matches, monthCursor, category, statusFilter, teamMap]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const m of filtered) {
      const key = m.playedAt.slice(0, 10);
      const arr = map.get(key) ?? [];
      arr.push(m);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const monthLabel = monthCursor.toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });

  const handleExportPdf = async () => {
    try {
      const html = buildCalendarHtml(
        filtered,
        teams,
        monthLabel,
        CALENDAR_CATEGORIES[category] ?? 'Todos'
      );
      await exportHtmlAsPdfOrPrint(html);
    } catch (e: any) {
      Alert.alert('Error al exportar', e?.message ?? 'No se pudo generar el PDF.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="CALENDARIO"
        subtitle="Filtros combinables y exportación PDF"
        isFirebaseMode={isFirebaseMode}
        rightAction={
          <TouchableOpacity style={styles.pdfBtn} onPress={handleExportPdf}>
            <Ionicons name="document-text-outline" size={16} color="#1C0D06" />
            <Text style={styles.pdfBtnText}>PDF</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.filtersBox}>
        <View style={styles.monthBar}>
          <TouchableOpacity
            style={styles.monthNav}
            onPress={() =>
              setMonthCursor(
                new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1)
              )
            }
          >
            <Text style={styles.monthNavText}>← Anterior</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{monthLabel.toUpperCase()}</Text>
          <TouchableOpacity
            style={styles.monthNav}
            onPress={() =>
              setMonthCursor(
                new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1)
              )
            }
          >
            <Text style={styles.monthNavText}>Siguiente →</Text>
          </TouchableOpacity>
        </View>

        <FilterChips
          selected={category}
          onSelect={setCategory}
          options={Object.entries(CALENDAR_CATEGORIES).map(([key, label]) => ({
            key,
            label,
          }))}
        />

        <FilterChips
          selected={statusFilter}
          onSelect={setStatusFilter}
          options={[
            { key: 'todos', label: 'Todos los estados' },
            ...Object.entries(MATCH_STATUSES).map(([key, label]) => ({
              key,
              label,
            })),
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {groupedByDay.length === 0 ? (
          <EmptyState
            icon="calendar-clear-outline"
            title="Sin encuentros en este mes"
            description="Ajusta el mes, categoría o estado para ver programación."
          />
        ) : (
          groupedByDay.map(([dateKey, dayMatches]) => (
            <GlassCard key={dateKey} style={{ gap: 10 }}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>
                  {new Date(`${dateKey}T12:00:00`).toLocaleDateString('es-PE', {
                    weekday: 'long',
                    day: '2-digit',
                    month: 'long',
                  })}
                </Text>
                <Text style={styles.dayCount}>{dayMatches.length} partidos</Text>
              </View>
              {dayMatches.map((m) => {
                const home = teamMap.get(m.homeTeamId);
                const away = teamMap.get(m.awayTeamId);
                const time = new Date(m.playedAt).toLocaleTimeString('es-PE', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <View key={m.id} style={styles.itemRow}>
                    <View style={styles.timeBox}>
                      <Text style={styles.timeText}>{time}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.matchText}>
                        {home?.name ?? 'Local'}{' '}
                        {m.status !== 'scheduled'
                          ? `${m.homeScore ?? 0} - ${m.awayScore ?? 0}`
                          : 'vs'}{' '}
                        {away?.name ?? 'Visita'}
                      </Text>
                      <Text style={styles.subText}>
                        {m.venue ?? 'Coliseo Cerrado de Abancay'} •{' '}
                        {(home?.category ?? '').toUpperCase()}
                      </Text>
                    </View>
                    <StatusBadge status={m.status} />
                  </View>
                );
              })}
            </GlassCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pdfBtnText: { color: '#0F172A', fontSize: 12, fontWeight: '800' },
  filtersBox: {
    padding: 12,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: 6,
  },
  monthBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  monthNav: {
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  monthNavText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '600' },
  monthTitle: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 6,
  },
  dayTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  dayCount: { color: COLORS.textSecondary, fontSize: 11 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  timeBox: {
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  timeText: { color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  matchText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  subText: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
});
