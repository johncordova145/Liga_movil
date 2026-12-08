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
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import {
  buildStandingsHtml,
  exportHtmlAsPdfOrPrint,
} from '../../services/reportExportService';
import { calculateStandings } from '../../services/standingsService';
import { COLORS } from '../../theme/colors';
import { CALENDAR_CATEGORIES, TeamCategory } from '../../types/models';

export const StandingsScreen: React.FC = () => {
  const { teams, matches, isFirebaseMode } = useLeague();
  const [category, setCategory] = useState<string>('todos');

  const rows = useMemo(
    () =>
      calculateStandings(
        teams,
        matches,
        category === 'todos' ? 'todos' : (category as TeamCategory)
      ),
    [teams, matches, category]
  );

  const handleExportPdf = async () => {
    try {
      const html = buildStandingsHtml(
        rows,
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
        title="TABLA FIBA"
        subtitle="Posiciones oficiales y exportación PDF"
        isFirebaseMode={isFirebaseMode}
        rightAction={
          <TouchableOpacity style={styles.pdfBtn} onPress={handleExportPdf}>
            <Ionicons name="document-text-outline" size={16} color="#0F172A" />
            <Text style={styles.pdfBtnText}>PDF</Text>
          </TouchableOpacity>
        }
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
        {rows.length === 0 ? (
          <EmptyState
            title="Sin equipos en esta categoría"
            description="Registra equipos y partidos finalizados para ver la tabla FIBA."
          />
        ) : (
          <GlassCard>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ minWidth: 540 }}>
                <View style={styles.thead}>
                  <Text style={[styles.th, { width: 34 }]}>POS</Text>
                  <Text style={[styles.th, { width: 170, textAlign: 'left' }]}>
                    EQUIPO
                  </Text>
                  <Text style={[styles.th, { width: 40 }]}>PJ</Text>
                  <Text style={[styles.th, { width: 40 }]}>PG</Text>
                  <Text style={[styles.th, { width: 40 }]}>PP</Text>
                  <Text style={[styles.th, { width: 48 }]}>PF</Text>
                  <Text style={[styles.th, { width: 48 }]}>PC</Text>
                  <Text style={[styles.th, { width: 52 }]}>DIF</Text>
                  <Text style={[styles.th, { width: 48, color: COLORS.gold }]}>
                    PTS
                  </Text>
                </View>

                {rows.map((r, idx) => (
                  <View
                    key={r.teamId}
                    style={[
                      styles.trow,
                      idx < 4 && category === 'hombres' && styles.playoffZone,
                    ]}
                  >
                    <Text style={[styles.td, { width: 34, fontWeight: '800' }]}>
                      {idx + 1}
                    </Text>
                    <View style={{ width: 170 }}>
                      <Text
                        style={[styles.td, { textAlign: 'left', fontWeight: '700' }]}
                        numberOfLines={1}
                      >
                        {r.equipo}
                      </Text>
                      <Text style={styles.catSub}>
                        {r.code} • {r.category.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.td, { width: 40 }]}>{r.pj}</Text>
                    <Text style={[styles.td, { width: 40, color: COLORS.success }]}>
                      {r.pg}
                    </Text>
                    <Text style={[styles.td, { width: 40, color: COLORS.danger }]}>
                      {r.pp}
                    </Text>
                    <Text style={[styles.td, { width: 48 }]}>{r.pf}</Text>
                    <Text style={[styles.td, { width: 48 }]}>{r.pc}</Text>
                    <Text style={[styles.td, { width: 52 }]}>
                      {r.dif > 0 ? `+${r.dif}` : r.dif}
                    </Text>
                    <Text
                      style={[
                        styles.td,
                        { width: 48, color: COLORS.gold, fontWeight: '900' },
                      ]}
                    >
                      {r.puntos}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </GlassCard>
        )}

        <GlassCard style={{ gap: 4 }}>
          <Text style={styles.legendTitle}>Reglamento Oficial FIBA</Text>
          <Text style={styles.legendText}>
            • Victoria = 2 puntos | Derrota = 1 punto | Desempate: Puntos →
            Diferencia (DIF) → Puntos a Favor (PF).
          </Text>
          <Text style={styles.legendText}>
            • Los 4 mejores equipos clasifican a Playoffs Semifinales (1° vs 4° y
            2° vs 3°).
          </Text>
        </GlassCard>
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
  filterBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  thead: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 8,
    marginBottom: 4,
  },
  th: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  trow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  playoffZone: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.gold,
    paddingLeft: 4,
  },
  td: { color: COLORS.textPrimary, fontSize: 13, textAlign: 'center' },
  catSub: { color: COLORS.textMuted, fontSize: 10 },
  legendTitle: { color: COLORS.gold, fontSize: 13, fontWeight: '800' },
  legendText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
});
