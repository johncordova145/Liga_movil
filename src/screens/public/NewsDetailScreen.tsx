import React, { useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { EmptyState, GlassCard } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS } from '../../theme/colors';

export const NewsDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { newsId } = route.params as { newsId: string };
  const { news } = useLeague();

  const article = news.find((n) => n.id === newsId);
  const related = useMemo(
    () =>
      news
        .filter((n) => n.id !== newsId && Boolean(n.publishedAt))
        .slice(0, 3),
    [news, newsId]
  );

  if (!article) {
    return (
      <View style={styles.container}>
        <EmptyState title="Noticia no encontrada" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {article.imageUrl ? (
        <Image
          source={{ uri: article.imageUrl }}
          style={styles.heroImg}
          resizeMode="cover"
        />
      ) : null}

      <GlassCard style={{ gap: 10 }}>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.meta}>
          Por {article.authorName ?? 'Prensa Liga Abancay'} •{' '}
          {new Date(article.publishedAt ?? article.createdAt).toLocaleString('es-PE')}
        </Text>
        {article.excerpt ? (
          <Text style={styles.excerpt}>{article.excerpt}</Text>
        ) : null}
        <Text style={styles.content}>{article.content}</Text>
      </GlassCard>

      {related.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Text style={styles.relHeader}>Noticias Relacionadas</Text>
          {related.map((r) => (
            <TouchableOpacity
              key={r.id}
              onPress={() => navigation.replace('NewsDetail', { newsId: r.id })}
            >
              <GlassCard>
                <Text style={styles.relTitle}>{r.title}</Text>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  heroImg: { width: '100%', height: 200, borderRadius: 16 },
  title: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '900' },
  meta: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  excerpt: {
    color: COLORS.gold,
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  content: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 22 },
  relHeader: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  relTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
});
