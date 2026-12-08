import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { GlassCard, StatusBadge } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { summarizeBracket } from '../../services/playoffService';
import { COLORS } from '../../theme/colors';
import { PLAYOFF_ROUNDS, PlayoffMatch } from '../../types/models';

export const AdminPlayoffsScreen: React.FC = () => {
  const {
    playoffs,
    teams,
    matches,
    generatePlayoffs,
    recordPlayoffResult,
    resetPlayoffs,
  } = useLeague();

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const summary = useMemo(
    () => summarizeBracket(playoffs, teams, matches),
    [playoffs, teams, matches]
  );

  const [scores, setScores] = useState<
    Record<string, { home: string; away: string; notes: string }>
  >({});

  const handleGenerate = async () => {
    try {
      await generatePlayoffs();
      Alert.alert(
        'Llaves Generadas',
        'Semifinales 1° vs 4° y 2° vs 3° creadas desde el Top 4 FIBA.'
      );
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudieron generar las llaves.');
    }
  };

  const handleRecord = async (pm: PlayoffMatch) => {
    const draft = scores[pm.id] ?? {
      home: String(pm.homeScore ?? ''),
      away: String(pm.awayScore ?? ''),
      notes: pm.notes ?? '',
    };
    try {
      const h = Number(draft.home);
      const a = Number(draft.away);
      if (draft.home === '' || draft.away === '' || Number.isNaN(h) || Number.isNaN(a)) {
        throw new Error('Ingresa ambos marcadores.');
      }
      await recordPlayoffResult(pm.id, h, a, draft.notes || null);
      Alert.alert(
        'Resultado Registrado',
        'Marcador guardado y llaves actualizadas automáticamente.'
      );
    } catch (e: any) {
      Alert.alert('Validación FIBA', e?.message ?? 'Error al registrar marcador.');
    }
  };

  const renderEditor = (pm: PlayoffMatch) => {
    const home = pm.homeTeamId ? teamMap.get(pm.homeTeamId) : null;
    const away = pm.awayTeamId ? teamMap.get(pm.awayTeamId) : null;
    const draft = scores[pm.id] ?? {
      home: pm.homeScore !== null && pm.homeScore !== undefined ? String(pm.homeScore) : '',
      away: pm.awayScore !== null && pm.awayScore !== undefined ? String(pm.awayScore) : '',
      notes: pm.notes ?? '',
    };

    return (
      <GlassCard key={pm.id} style={{ gap: 8 }}>
        <View style={styles.rowBetween}>
          <Text style={styles.roundTitle}>
            {PLAYOFF_ROUNDS[pm.round]}
            {pm.round === 'semifinal' ? ` #${pm.bracketPosition}` : ''}
          </Text>
          <StatusBadge status={pm.status} />
        </View>
        <Text style={styles.matchLabel}>
          {home?.name ?? 'Por definir'} vs {away?.name ?? 'Por definir'}
        </Text>

        {home && away ? (
          <>
            <View style={styles.rowGap}>
              <TextInput
                value={draft.home}
                onChangeText={(v) =>
                  setScores((p) => ({
                    ...p,
                    [pm.id]: { ...draft, home: v.replace(/[^0-9]/g, '') },
                  }))
                }
                placeholder={`Pts ${home.code}`}
                keyboardType="numeric"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={draft.away}
                onChangeText={(v) =>
                  setScores((p) => ({
                    ...p,
                    [pm.id]: { ...draft, away: v.replace(/[^0-9]/g, '') },
                  }))
                }
                placeholder={`Pts ${away.code}`}
                keyboardType="numeric"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
            </View>
            <TextInput
              value={draft.notes}
              onChangeText={(v) =>
                setScores((p) => ({ ...p, [pm.id]: { ...draft, notes: v } }))
              }
              placeholder="Notas (ej. Prórroga 5 min)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => handleRecord(pm)}
            >
              <Text style={styles.primaryBtnText}>
                Registrar Marcador & Avanzar
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text style={styles.waitText}>
            Esperando definición de semifinales...
          </Text>
        )}
      </GlassCard>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.headerTitle}>
          Control de Playoffs y Macrorregional (HU-02)
        </Text>
        <Text style={styles.sub}>
          Genera Semifinales 1° vs 4° y 2° vs 3° según la Tabla FIBA. No se
          permiten empates.
        </Text>
        <View style={styles.rowGap}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleGenerate}>
            <Text style={styles.primaryBtnText}>Generar Llaves Top 4</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dangerBtn} onPress={resetPlayoffs}>
            <Text style={styles.dangerBtnText}>Reiniciar</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {summary.champion ? (
        <GlassCard style={styles.champBox}>
          <Text style={styles.champText}>
            Campeón: {summary.champion.name} | Subcampeón:{' '}
            {summary.runnerUp?.name} (Clasificados al Macrorregional Sur)
          </Text>
        </GlassCard>
      ) : null}

      {playoffs.map(renderEditor)}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  headerTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
  sub: { color: COLORS.textSecondary, fontSize: 12 },
  rowGap: { flexDirection: 'row', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundTitle: { color: COLORS.primary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  matchLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    color: COLORS.textPrimary,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#1C0D06', fontWeight: '800', fontSize: 13 },
  dangerBtn: {
    paddingHorizontal: 14,
    backgroundColor: '#DC2626',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  dangerBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  waitText: { color: COLORS.textMuted, fontSize: 12, fontStyle: 'italic' },
  champBox: { borderColor: COLORS.gold, backgroundColor: 'rgba(250,204,21,0.14)' },
  champText: { color: COLORS.gold, fontSize: 13, fontWeight: '800' },
});
