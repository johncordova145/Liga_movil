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
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  FilterChips,
  GlassCard,
  StatusBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';
import { GameMatch, MatchStatus, MATCH_STATUSES } from '../../types/models';

export const AdminMatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { matches, teams, saveMatch, deleteMatch } = useLeague();

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [homeTeamId, setHomeTeamId] = useState(teams[0]?.id ?? '');
  const [awayTeamId, setAwayTeamId] = useState(teams[1]?.id ?? '');
  const [dateInput, setDateInput] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 16).replace('T', ' ')
  );
  const [stage, setStage] = useState('Fase Regular');
  const [venue, setVenue] = useState('Coliseo Cerrado de Abancay');
  const [status, setStatus] = useState<MatchStatus>('scheduled');
  const [homeScore, setHomeScore] = useState('0');
  const [awayScore, setAwayScore] = useState('0');

  const resetForm = () => {
    setEditingId(null);
    setHomeTeamId(teams[0]?.id ?? '');
    setAwayTeamId(teams[1]?.id ?? '');
    setStage('Fase Regular');
    setVenue('Coliseo Cerrado de Abancay');
    setStatus('scheduled');
    setHomeScore('0');
    setAwayScore('0');
  };

  const loadForEdit = (m: GameMatch) => {
    setEditingId(m.id);
    setHomeTeamId(m.homeTeamId);
    setAwayTeamId(m.awayTeamId);
    setDateInput(m.playedAt.slice(0, 16).replace('T', ' '));
    setStage(m.stage ?? 'Fase Regular');
    setVenue(m.venue ?? 'Coliseo Cerrado de Abancay');
    setStatus(m.status);
    setHomeScore(String(m.homeScore ?? 0));
    setAwayScore(String(m.awayScore ?? 0));
  };

  const handleSave = async () => {
    try {
      const iso = new Date(dateInput.replace(' ', 'T')).toISOString();
      await saveMatch({
        id: editingId ?? undefined,
        homeTeamId,
        awayTeamId,
        playedAt: iso,
        stage,
        venue,
        status,
        homeScore: status === 'scheduled' ? null : Number(homeScore),
        awayScore: status === 'scheduled' ? null : Number(awayScore),
      });
      Alert.alert('Guardado', 'Partido registrado correctamente.');
      resetForm();
    } catch (e: any) {
      Alert.alert('Validación', e?.message ?? 'Revisa los datos del partido.');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar', '¿Seguro que deseas eliminar este partido?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => deleteMatch(id),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 10 }}>
        <Text style={styles.formTitle}>
          {editingId ? 'Editar Partido' : 'Registrar Nuevo Partido'}
        </Text>

        <Text style={styles.label}>Equipo Local</Text>
        <FilterChips
          selected={homeTeamId}
          onSelect={setHomeTeamId}
          options={teams.map((t) => ({ key: t.id, label: `${t.code} - ${t.name}` }))}
        />

        <Text style={styles.label}>Equipo Visitante</Text>
        <FilterChips
          selected={awayTeamId}
          onSelect={setAwayTeamId}
          options={teams.map((t) => ({ key: t.id, label: `${t.code} - ${t.name}` }))}
        />

        <Text style={styles.label}>Fecha y Hora (YYYY-MM-DD HH:mm)</Text>
        <TextInput
          value={dateInput}
          onChangeText={setDateInput}
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
        />

        <Text style={styles.label}>Etapa / Jornada</Text>
        <TextInput
          value={stage}
          onChangeText={setStage}
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
        />

        <Text style={styles.label}>Sede / Coliseo</Text>
        <TextInput
          value={venue}
          onChangeText={setVenue}
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
        />

        <Text style={styles.label}>Estado</Text>
        <FilterChips
          selected={status}
          onSelect={(s) => setStatus(s as MatchStatus)}
          options={Object.entries(MATCH_STATUSES).map(([k, v]) => ({
            key: k,
            label: v,
          }))}
        />

        {status !== 'scheduled' ? (
          <View style={styles.scoreInputs}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Puntos Local</Text>
              <TextInput
                value={homeScore}
                onChangeText={setHomeScore}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Puntos Visita</Text>
              <TextInput
                value={awayScore}
                onChangeText={setAwayScore}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
          </View>
        ) : null}

        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>
              {editingId ? 'Actualizar Partido' : 'Guardar Partido'}
            </Text>
          </TouchableOpacity>
          {editingId ? (
            <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </GlassCard>

      <Text style={styles.listHeader}>Partidos Registrados ({matches.length})</Text>

      {[...matches]
        .sort((a, b) => b.playedAt.localeCompare(a.playedAt))
        .map((m) => {
          const home = teamMap.get(m.homeTeamId);
          const away = teamMap.get(m.awayTeamId);
          return (
            <GlassCard key={m.id} style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.matchTitle}>
                  {home?.name ?? 'Local'} vs {away?.name ?? 'Visita'}
                </Text>
                <StatusBadge status={m.status} />
              </View>
              <Text style={styles.meta}>
                {new Date(m.playedAt).toLocaleString('es-PE')} •{' '}
                {m.status !== 'scheduled'
                  ? `Marcador: ${m.homeScore ?? 0} - ${m.awayScore ?? 0}`
                  : 'Sin marcador'}
              </Text>
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => loadForEdit(m)}
                >
                  <Ionicons name="create-outline" size={16} color={COLORS.info} />
                  <Text style={[styles.actionText, { color: COLORS.info }]}>
                    Editar
                  </Text>
                </TouchableOpacity>

                {m.status === 'finished' ? (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() =>
                      navigation.navigate('AdminMatchStats', { matchId: m.id })
                    }
                  >
                    <Ionicons
                      name="stats-chart-outline"
                      size={16}
                      color={COLORS.gold}
                    />
                    <Text style={[styles.actionText, { color: COLORS.gold }]}>
                      Planilla (HU-04)
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleDelete(m.id)}
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                  <Text style={[styles.actionText, { color: COLORS.danger }]}>
                    Eliminar
                  </Text>
                </TouchableOpacity>
              </View>
            </GlassCard>
          );
        })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  formTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
  label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  scoreInputs: { flexDirection: 'row', gap: 10 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#1C0D06', fontWeight: '800', fontSize: 14 },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.textSecondary, fontWeight: '700' },
  listHeader: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800', marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  matchTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', flex: 1 },
  meta: { color: COLORS.textSecondary, fontSize: 12 },
  actionsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
});
