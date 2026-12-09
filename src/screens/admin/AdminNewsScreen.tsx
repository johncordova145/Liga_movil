import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';
import { NewsArticle } from '../../types/models';

export const AdminNewsScreen: React.FC = () => {
  const { news, saveNews, deleteNews } = useLeague();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setExcerpt('');
    setContent('');
    setIsPublished(true);
    setLocalImageUri(null);
    setExistingImageUrl(null);
  };

  const loadEdit = (n: NewsArticle) => {
    setEditingId(n.id);
    setTitle(n.title);
    setExcerpt(n.excerpt ?? '');
    setContent(n.content);
    setIsPublished(Boolean(n.publishedAt));
    setLocalImageUri(null);
    setExistingImageUrl(n.imageUrl ?? null);
  };

  const pickBanner = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.35,
    });
    if (!res.canceled && res.assets?.[0]) {
      setLocalImageUri(res.assets[0].uri);
    }
  };

  const handleSave = async () => {
    try {
      if (!title.trim() || !content.trim()) {
        throw new Error('Título y contenido son obligatorios.');
      }
      await saveNews({
        id: editingId ?? undefined,
        title,
        excerpt,
        content,
        isPublished,
        localImageUri,
        existingImageUrl,
      });
      Alert.alert('Guardado', 'Noticia guardada correctamente.');
      resetForm();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo guardar la noticia.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard style={{ gap: 8 }}>
        <Text style={styles.headerTitle}>
          {editingId ? 'Editar Noticia' : 'Publicar Noticia (HU-03)'}
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Título de la noticia"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <TextInput
          value={excerpt}
          onChangeText={setExcerpt}
          placeholder="Extracto o resumen corto"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Contenido completo..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          style={[styles.input, { minHeight: 96, textAlignVertical: 'top' }]}
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Publicar inmediatamente</Text>
          <Switch value={isPublished} onValueChange={setIsPublished} />
        </View>

        <TouchableOpacity style={styles.secondaryBtn} onPress={pickBanner}>
          <Ionicons name="image-outline" size={16} color={COLORS.gold} />
          <Text style={styles.secondaryBtnText}>
            {localImageUri ? 'Imagen seleccionada ✓' : 'Adjuntar Banner (Firebase Storage)'}
          </Text>
        </TouchableOpacity>

        <View style={styles.rowGap}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
            <Text style={styles.primaryBtnText}>
              {editingId ? 'Actualizar Noticia' : 'Guardar Noticia'}
            </Text>
          </TouchableOpacity>
          {editingId ? (
            <TouchableOpacity style={styles.secondaryBtn} onPress={resetForm}>
              <Text style={styles.secondaryBtnText}>Cancelar</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </GlassCard>

      <Text style={styles.listHeader}>Noticias ({news.length})</Text>
      {news.map((n) => (
        <GlassCard key={n.id} style={styles.newsRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.newsTitle}>{n.title}</Text>
            <Text style={styles.newsMeta}>
              {n.publishedAt ? 'Publicada' : 'Borrador'} •{' '}
              {new Date(n.createdAt).toLocaleDateString('es-PE')}
            </Text>
          </View>
          <TouchableOpacity onPress={() => loadEdit(n)} style={{ padding: 6 }}>
            <Ionicons name="create-outline" size={18} color={COLORS.info} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => deleteNews(n.id)}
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
  headerTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  rowGap: { flexDirection: 'row', gap: 8 },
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
  newsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  newsTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  newsMeta: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
});
