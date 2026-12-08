import React, { useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  EmptyState,
  GlassCard,
  LeagueHeader,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';

export const NewsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { news, isFirebaseMode } = useLeague();
  const [query, setQuery] = useState('');

  const published = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news
      .filter((n) => Boolean(n.publishedAt))
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          (n.excerpt ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
  }, [news, query]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="NOTICIAS OFICIALES"
        subtitle="Prensa Liga Distrital Abancay"
        isFirebaseMode={isFirebaseMode}
      />

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar noticias, torneos, clubes..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {published.length === 0 ? (
          <EmptyState
            icon="newspaper-outline"
            title="No se encontraron noticias"
            description="Prueba con otro término de búsqueda."
          />
        ) : (
          published.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => navigation.navigate('NewsDetail', { newsId: item.id })}
            >
              <GlassCard style={{ gap: 8 }}>
                {item.imageUrl ? (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.banner}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={styles.title}>{item.title}</Text>
                {item.excerpt ? (
                  <Text style={styles.excerpt}>{item.excerpt}</Text>
                ) : null}
                <Text style={styles.meta}>
                  Por {item.authorName ?? 'Prensa Oficial'} •{' '}
                  {new Date(item.publishedAt ?? item.createdAt).toLocaleDateString('es-PE')}
                </Text>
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  input: { flex: 1, color: COLORS.textPrimary, fontSize: 14 },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  banner: { width: '100%', height: 150, borderRadius: 12 },
  title: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  excerpt: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  meta: { color: COLORS.textMuted, fontSize: 11 },
});
