import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { FilterChips, GlassCard } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import {
  CSV_TEMPLATE_CONTENT,
  parsePlayersCsv,
} from '../../services/csvImportService';
import { COLORS } from '../../theme/colors';
import {
  PLAYER_POSITIONS,
  Player,
  PlayerPosition,
} from '../../types/models';

export const AdminPlayersScreen: React.FC = () => {
  const { teams, players, savePlayer, importPlayersBatch, deletePlayer } =
    useLeague();

  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id ?? '');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [position, setPosition] = useState<PlayerPosition>('base');
  const [heightCm, setHeightCm] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [csvText, setCsvText] = useState('');

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const filteredPlayers = useMemo(
    () =>
      players
        .filter((p) => !selectedTeamId || p.teamId === selectedTeamId)
        .sort((a, b) => a.jerseyNumber - b.jerseyNumber),
    [players, selectedTeamId]
  );

  const resetForm = () => {
    setEditingId(null);
    setFirstName('');
    setLastName('');
    setJerseyNumber('');
    setPosition('base');
    setHeightCm('');
    setBirthdate('');
  };

  const loadEdit = (p: Player) => {
    setEditingId(p.id);
    setSelectedTeamId(p.teamId);
    setFirstName(p.firstName);
    setLastName(p.lastName);
    setJerseyNumber(String(p.jerseyNumber));
    setPosition(p.position);
    setHeightCm(p.heightCm ? String(p.heightCm) : '');
    setBirthdate(p.birthdate ?? '');
  };

  const handleSave = async () => {
    try {
      if (!selectedTeamId) throw new Error('Selecciona un equipo.');
      if (!firstName.trim() || !lastName.trim()) {
        throw new Error('Ingresa nombres y apellidos.');
      }
      const dorsal = Number(jerseyNumber);
      if (!Number.isInteger(dorsal) || dorsal < 0 || dorsal > 99) {
        throw new Error('El dorsal debe estar entre 0 y 99.');
      }

      await savePlayer({
        id: editingId ?? undefined,
        teamId: selectedTeamId,
        firstName,
        lastName,
        jerseyNumber: dorsal,
        position,
        heightCm: heightCm ? Number(heightCm) : null,
        birthdate: birthdate.trim() || null,
      });
      Alert.alert('Guardado', 'Jugador guardado correctamente.');
      resetForm();
    } catch (e: any) {
      Alert.alert('Validación', e?.message ?? 'No se pudo guardar el jugador.');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([CSV_TEMPLATE_CONTENT], {
          type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'plantilla_jugadores.csv';
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
      const path = `${FileSystem.cacheDirectory}plantilla_jugadores.csv`;
      await FileSystem.writeAsStringAsync(path, CSV_TEMPLATE_CONTENT);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'text/csv' });
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo descargar la plantilla.');
    }
  };

  const handlePickCsvFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) return;

      const asset = res.assets[0];
      let content = '';
      if (Platform.OS === 'web') {
        const resp = await fetch(asset.uri);
        content = await resp.text();
      } else {
        content = await FileSystem.readAsStringAsync(asset.uri);
      }
      setCsvText(content);
      await processCsvContent(content);
    } catch (e: any) {
      Alert.alert('CSV', e?.message ?? 'No se pudo leer el archivo CSV.');
    }
  };

  const processCsvContent = async (raw: string) => {
    if (!selectedTeamId) {
      Alert.alert('Error', 'Selecciona un equipo destino primero.');
      return;
    }
    const existingInTeam = players.filter((p) => p.teamId === selectedTeamId);
    const result = parsePlayersCsv(raw, selectedTeamId, existingInTeam);

    if (result.validPlayers.length === 0) {
      Alert.alert(
        'CSV sin registros válidos',
        result.errors.slice(0, 5).join('\n') || 'Archivo inválido.'
      );
      return;
    }

    await importPlayersBatch(result.validPlayers);
    const msg =
      result.errors.length > 0
        ? `Importados: ${result.validPlayers.length}.\nOmitidos (${result.errors.length}):\n${result.errors.slice(0, 4).join('\n')}`
        : `Se importaron ${result.validPlayers.length} jugadores correctamente.`;
    Alert.alert('Importación CSV (HU-10)', msg);
    setCsvText('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.sectionTitle}>Equipo Destino / Filtro</Text>
        <FilterChips
          selected={selectedTeamId}
          onSelect={setSelectedTeamId}
          options={teams.map((t) => ({ key: t.id, label: `${t.code} - ${t.name}` }))}
        />
      </GlassCard>

      {/* Importación Masiva CSV (HU-10) */}
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.sectionTitle}>Importación Masiva CSV (HU-10)</Text>
        <Text style={styles.hint}>
          Encabezados obligatorios: first_name, last_name, jersey_number,
          position (base, escolta, alero, ala_pivot, pivot).
        </Text>
        <View style={styles.rowGap}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleDownloadTemplate}
          >
            <Ionicons name="download-outline" size={16} color={COLORS.gold} />
            <Text style={styles.secondaryBtnText}>Plantilla CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handlePickCsvFile}
          >
            <Ionicons name="document-attach-outline" size={16} color="#1C0D06" />
            <Text style={styles.primaryBtnText}>Subir Archivo .CSV</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          value={csvText}
          onChangeText={setCsvText}
          multiline
          placeholder="O pega aquí las líneas CSV..."
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
        />
        {csvText.trim() ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => processCsvContent(csvText)}
          >
            <Text style={styles.primaryBtnText}>Procesar CSV Pegado</Text>
          </TouchableOpacity>
        ) : null}
      </GlassCard>

      {/* Formulario individual */}
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.sectionTitle}>
          {editingId ? 'Editar Jugador' : 'Nuevo Jugador'}
        </Text>
        <View style={styles.rowGap}>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Nombres"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Apellidos"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
        </View>
        <View style={styles.rowGap}>
          <TextInput
            value={jerseyNumber}
            onChangeText={setJerseyNumber}
            placeholder="Dorsal (0-99)"
            keyboardType="numeric"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            value={heightCm}
            onChangeText={setHeightCm}
            placeholder="Estatura cm"
            keyboardType="numeric"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
        </View>
        <TextInput
          value={birthdate}
          onChangeText={setBirthdate}
          placeholder="Nacimiento (YYYY-MM-DD opcional)"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <FilterChips
          selected={position}
          onSelect={(k) => setPosition(k as PlayerPosition)}
          options={Object.entries(PLAYER_POSITIONS).map(([k, v]) => ({
            key: k,
            label: v,
          }))}
        />
        <View style={styles.rowGap}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
            <Text style={styles.primaryBtnText}>
              {editingId ? 'Actualizar' : 'Registrar Jugador'}
            </Text>
          </TouchableOpacity>
          {editingId ? (
            <TouchableOpacity style={styles.secondaryBtn} onPress={resetForm}>
              <Text style={styles.secondaryBtnText}>Cancelar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </GlassCard>

      <Text style={styles.listHeader}>
        Plantilla ({filteredPlayers.length} jugadores)
      </Text>
      {filteredPlayers.map((p) => (
        <GlassCard key={p.id} style={styles.playerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.playerName}>
              #{p.jerseyNumber} {p.firstName} {p.lastName}
            </Text>
            <Text style={styles.playerSub}>
              {teamMap.get(p.teamId)?.name ?? ''} • {PLAYER_POSITIONS[p.position]}
              {p.heightCm ? ` • ${p.heightCm} cm` : ''}
            </Text>
          </View>
          <TouchableOpacity onPress={() => loadEdit(p)} style={{ padding: 6 }}>
            <Ionicons name="create-outline" size={18} color={COLORS.info} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => deletePlayer(p.id)}
            style={{ padding: 6 }}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </GlassCard>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  sectionTitle: { color: COLORS.gold, fontSize: 15, fontWeight: '800' },
  hint: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 16 },
  rowGap: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryBtnText: { color: '#1C0D06', fontWeight: '800', fontSize: 13 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  secondaryBtnText: { color: COLORS.gold, fontWeight: '700', fontSize: 13 },
  listHeader: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  playerName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  playerSub: { color: COLORS.textSecondary, fontSize: 11 },
});
