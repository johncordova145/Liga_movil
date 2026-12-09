import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { FilterChips, GlassCard, TeamBadge } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { uploadImageToCloudinary } from '../../services/cloudinaryService';
import { COLORS } from '../../theme/colors';
import { Team, TEAM_CATEGORIES, TeamCategory } from '../../types/models';

export const AdminTeamsScreen: React.FC = () => {
  const { teams, players, saveTeam, deleteTeam } = useLeague();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<TeamCategory>('hombres');
  const [zone, setZone] = useState('Zona A');
  const [city, setCity] = useState('Abancay');
  const [coach, setCoach] = useState('');
  const [founded, setFounded] = useState('2020');
  const [localFlagUri, setLocalFlagUri] = useState<string | null>(null);
  const [existingFlagUrl, setExistingFlagUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setCategory('hombres');
    setZone('Zona A');
    setCity('Abancay');
    setCoach('');
    setFounded('2020');
    setLocalFlagUri(null);
    setExistingFlagUrl(null);
  };

  const loadEdit = (t: Team) => {
    setEditingId(t.id);
    setName(t.name);
    setCode(t.code);
    setCategory(t.category);
    setZone(t.zone ?? 'Zona A');
    setCity(t.city);
    setCoach(t.coach ?? '');
    setFounded(t.founded ? String(t.founded) : '');
    setLocalFlagUri(null);
    setExistingFlagUrl(t.flagUrl ?? null);
  };

  const pickLogo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });
    if (!res.canceled && res.assets?.[0]) {
      setLocalFlagUri(res.assets[0].uri);
    }
  };

  const handleSave = async () => {
    try {
      if (!name.trim()) throw new Error('Ingresa el nombre del equipo.');
      setSaving(true);

      let finalFlagUrl = existingFlagUrl;
      if (localFlagUri) {
        finalFlagUrl = await uploadImageToCloudinary(localFlagUri);
      }

      await saveTeam({
        id: editingId ?? undefined,
        name,
        code,
        category,
        zone,
        city,
        coach,
        founded: founded ? Number(founded) : null,
        flagUrl: finalFlagUrl,
        localFlagUri: null,
      });
      Alert.alert('Guardado', 'Equipo y escudo registrados correctamente.');
      resetForm();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo guardar el equipo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar Equipo', '¿Deseas eliminar este club?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTeam(id);
          } catch (e: any) {
            Alert.alert('Bloqueado', e?.message ?? 'No se pudo eliminar.');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.title}>
          {editingId ? 'Editar Club' : 'Registrar Nuevo Club'}
        </Text>
        <View style={styles.rowGap}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nombre del equipo"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 2 }]}
          />
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Sigla (3)"
            maxLength={3}
            autoCapitalize="characters"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
        </View>
        <FilterChips
          selected={category}
          onSelect={(c) => setCategory(c as TeamCategory)}
          options={Object.entries(TEAM_CATEGORIES).map(([k, v]) => ({
            key: k,
            label: v,
          }))}
        />
        <View style={styles.rowGap}>
          <TextInput
            value={zone}
            onChangeText={setZone}
            placeholder="Zona"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="Ciudad"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
        </View>
        <View style={styles.rowGap}>
          <TextInput
            value={coach}
            onChangeText={setCoach}
            placeholder="Entrenador / DT"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 2 }]}
          />
          <TextInput
            value={founded}
            onChangeText={setFounded}
            placeholder="Año"
            keyboardType="numeric"
            placeholderTextColor={COLORS.textMuted}
            style={[styles.input, { flex: 1 }]}
          />
        </View>

        <TouchableOpacity style={styles.secondaryBtn} onPress={pickLogo}>
          <Ionicons name="image-outline" size={16} color={COLORS.gold} />
          <Text style={styles.secondaryBtnText}>
            {localFlagUri
              ? 'Escudo nuevo seleccionado ✓'
              : existingFlagUrl
              ? 'Cambiar Escudo (Cloudinary)'
              : 'Seleccionar Escudo (Cloudinary)'}
          </Text>
        </TouchableOpacity>

        <View style={styles.rowGap}>
          <TouchableOpacity
            disabled={saving}
            style={[styles.primaryBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave}
          >
            <Text style={styles.primaryBtnText}>
              {saving
                ? 'Subiendo y guardando...'
                : editingId
                ? 'Actualizar Club'
                : 'Guardar Club'}
            </Text>
          </TouchableOpacity>
          {editingId ? (
            <TouchableOpacity
              disabled={saving}
              style={styles.secondaryBtn}
              onPress={resetForm}
            >
              <Text style={styles.secondaryBtnText}>Cancelar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </GlassCard>

      <Text style={styles.listHeader}>Clubes ({teams.length})</Text>
      {teams.map((t) => (
        <GlassCard key={t.id} style={styles.teamRow}>
          <TeamBadge team={t} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={styles.teamName}>{t.name}</Text>
            <Text style={styles.teamSub}>
              {t.code} • {TEAM_CATEGORIES[t.category]} •{' '}
              {players.filter((p) => p.teamId === t.id).length} jugadores
            </Text>
          </View>
          <TouchableOpacity onPress={() => loadEdit(t)} style={{ padding: 6 }}>
            <Ionicons name="create-outline" size={18} color={COLORS.info} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDelete(t.id)}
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
  title: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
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
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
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
  secondaryBtnText: { color: COLORS.gold, fontWeight: '700', fontSize: 12 },
  listHeader: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  teamName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  teamSub: { color: COLORS.textSecondary, fontSize: 11 },
});