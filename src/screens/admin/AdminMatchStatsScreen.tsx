import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { EmptyState, GlassCard } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';

type StatDraft = {
  points: string;
  rebounds: string;
  assists: string;
  fouls: string;
};

export const AdminMatchStatsScreen: React.FC = () => {
  const route = useRoute<any>();
  const { matchId } = route.params as { matchId: string };
  const { matches, teams, players, stats, saveMatchStats } = useLeague();

  const match = matches.find((m) => m.id === matchId);
  const home = teams.find((t) => t.id === match?.homeTeamId);
  const away = teams.find((t) => t.id === match?.awayTeamId);

  const rosterPlayers = useMemo(() => {
    if (!match) return [];
    return players
      .filter(
        (p) => p.teamId === match.homeTeamId || p.teamId === match.awayTeamId
      )
      .sort((a, b) => a.jerseyNumber - b.jerseyNumber);
  }, [players, match]);

  const [drafts, setDrafts] = useState<Record<string, StatDraft>>({});
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const initial: Record<string, StatDraft> = {};
    for (const p of rosterPlayers) {
      const existing = stats.find(
        (s) => s.gameMatchId === matchId && s.playerId === p.id
      );
      initial[p.id] = {
        points: String(existing?.points ?? 0),
        rebounds: String(existing?.rebounds ?? 0),
        assists: String(existing?.assists ?? 0),
        fouls: String(existing?.fouls ?? 0),
      };
    }
    setDrafts(initial);
  }, [rosterPlayers, stats, matchId]);

  if (!match || match.status !== 'finished') {
    return (
      <View style={styles.container}>
        <EmptyState
          title="Partido no disponible para planilla"
          description="Solo se pueden cargar estadísticas en partidos Finalizados."
        />
      </View>
    );
  }

  const updateField = (
    playerId: string,
    field: keyof StatDraft,
    value: string
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [playerId]: {
        ...(prev[playerId] ?? { points: '0', rebounds: '0', assists: '0', fouls: '0' }),
        [field]: value.replace(/[^0-9]/g, ''),
      },
    }));
  };

  const handleSave = async () => {
    try {
      const entries = rosterPlayers.map((p) => {
        const row = drafts[p.id] ?? {
          points: '0',
          rebounds: '0',
          assists: '0',
          fouls: '0',
        };
        return {
          playerId: p.id,
          teamId: p.teamId,
          points: Number(row.points || 0),
          rebounds: Number(row.rebounds || 0),
          assists: Number(row.assists || 0),
          fouls: Number(row.fouls || 0),
        };
      });

      const res = await saveMatchStats(matchId, entries);
      setWarnings(res.warnings);
      Alert.alert(
        'Planilla Guardada',
        res.warnings.length > 0
          ? 'Guardado con advertencias de cuadratura de puntos.'
          : 'Estadísticas individuales guardadas correctamente.'
      );
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudieron guardar las estadísticas.');
    }
  };

  const renderTeamBlock = (title: string, teamId: string) => {
    const teamPlayers = rosterPlayers.filter((p) => p.teamId === teamId);
    const totalPts = teamPlayers.reduce(
      (sum, p) => sum + Number(drafts[p.id]?.points ?? 0),
      0
    );

    return (
      <GlassCard style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={styles.teamTitle}>{title}</Text>
          <Text style={styles.sumText}>Suma PTS: {totalPts}</Text>
        </View>

        {teamPlayers.length === 0 ? (
          <Text style={styles.emptyText}>Este equipo no tiene jugadores en roster.</Text>
        ) : (
          teamPlayers.map((p) => {
            const d = drafts[p.id] ?? {
              points: '0',
              rebounds: '0',
              assists: '0',
              fouls: '0',
            };
            return (
              <View key={p.id} style={styles.playerCard}>
                <Text style={styles.playerName}>
                  #{p.jerseyNumber} {p.firstName} {p.lastName}
                </Text>
                <View style={styles.inputsRow}>
                  {(
                    [
                      ['points', 'PTS'],
                      ['rebounds', 'REB'],
                      ['assists', 'AST'],
                      ['fouls', 'FLT(0-5)'],
                    ] as [keyof StatDraft, string][]
                  ).map(([field, label]) => (
                    <View key={field} style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>{label}</Text>
                      <TextInput
                        value={d[field]}
                        onChangeText={(v) => updateField(p.id, field, v)}
                        keyboardType="numeric"
                        style={styles.numInput}
                      />
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        )}
      </GlassCard>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 4 }}>
        <Text style={styles.headerTitle}>
          {home?.name ?? 'Local'} ({match.homeScore ?? 0}) vs{' '}
          {away?.name ?? 'Visita'} ({match.awayScore ?? 0})
        </Text>
        <Text style={styles.headerSub}>
          Registro individual de estadísticas (HU-04). Máximo 5 faltas por
          jugador.
        </Text>
      </GlassCard>

      {warnings.length > 0 ? (
        <GlassCard style={styles.warnCard}>
          {warnings.map((w, idx) => (
            <Text key={idx} style={styles.warnText}>
              • {w}
            </Text>
          ))}
        </GlassCard>
      ) : null}

      {renderTeamBlock(home?.name ?? 'Local', match.homeTeamId)}
      {renderTeamBlock(away?.name ?? 'Visita', match.awayTeamId)}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Guardar Planilla Oficial</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  headerTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
  headerSub: { color: COLORS.textSecondary, fontSize: 12 },
  warnCard: { borderColor: COLORS.warning, backgroundColor: COLORS.warningBg, gap: 4 },
  warnText: { color: COLORS.warning, fontSize: 12, fontWeight: '600' },
  teamTitle: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
  sumText: { color: COLORS.gold, fontSize: 13, fontWeight: '800' },
  emptyText: { color: COLORS.textMuted, fontSize: 12 },
  playerCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  playerName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  inputsRow: { flexDirection: 'row', gap: 8 },
  inputLabel: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700', marginBottom: 2 },
  numInput: {
    backgroundColor: COLORS.bgRoot,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 8,
    paddingVertical: 6,
    textAlign: 'center',
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#1C0D06', fontWeight: '900', fontSize: 15 },
});
