import { FlyerCarousel } from '../../components/FlyerCarousel';
import React, { useMemo } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  GlassCard,
  LeagueHeader,
  StatusBadge,
  TeamBadge,
} from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { calculateStandings } from '../../services/standingsService';
import { COLORS } from '../../theme/colors';
import { TEAM_CATEGORIES } from '../../types/models';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { teams, matches, news, isFirebaseMode, currentUser, canAccessAdmin } =
    useLeague();

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);

  const featuredMatches = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayMatches = matches.filter((m) => m.playedAt.startsWith(todayStr));
    if (todayMatches.length > 0) {
      return { title: 'Partidos de Hoy', items: todayMatches };
    }
    const upcoming = matches
      .filter((m) => m.status === 'scheduled' || m.status === 'live')
      .sort((a, b) => a.playedAt.localeCompare(b.playedAt))
      .slice(0, 4);
    return { title: 'Próximos Partidos', items: upcoming };
  }, [matches]);

  const topStandings = useMemo(
    () => calculateStandings(teams, matches, 'hombres').slice(0, 5),
    [teams, matches]
  );

  const latestNews = useMemo(
    () =>
      news
        .filter((n) => Boolean(n.publishedAt))
        .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
        .slice(0, 3),
    [news]
  );

  const quickLinks: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    onPress: () => void;
  }[] = [
    {
      label: 'Playoffs',
      icon: 'trophy-outline',
      color: COLORS.gold,
      onPress: () => navigation.navigate('Playoffs'),
    },
    {
      label: 'Líderes',
      icon: 'stats-chart-outline',
      color: COLORS.lime,
      onPress: () => navigation.navigate('Leaders'),
    },
    {
      label: 'Equipos',
      icon: 'shield-outline',
      color: COLORS.primary,
      onPress: () => navigation.navigate('Teams'),
    },
    {
      label: 'Calendario',
      icon: 'calendar-outline',
      color: COLORS.info,
      onPress: () => navigation.navigate('Calendar'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="GUERREROS DEL AMPAY"
        subtitle="Liga Abancay • F.D.P.B."
        isFirebaseMode={isFirebaseMode}
        rightAction={
          <TouchableOpacity
            style={styles.accountBtn}
            onPress={() =>
              navigation.navigate(canAccessAdmin ? 'AdminPanel' : 'Auth')
            }
          >
            <Ionicons
              name={currentUser ? 'person-circle' : 'log-in-outline'}
              size={22}
              color={canAccessAdmin ? COLORS.gold : COLORS.textPrimary}
            />
            <Text style={styles.accountBtnText}>
              {canAccessAdmin
                ? 'Admin'
                : currentUser
                ? currentUser.name.split(' ')[0]
                : 'Ingresar'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Hero Banner Institucional */}
        <GlassCard style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>CAMPEONATO OFICIAL 2026</Text>
              </View>
              <Text style={styles.heroTitle}>
                Liga Distrital de Básquetbol Abancay
              </Text>
              <Text style={styles.heroDesc}>
                Marcadores FIBA, tabla de posiciones, playoffs al Macrorregional
                Sur y estadísticas por jugador en tiempo real.
              </Text>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => navigation.navigate('Playoffs')}
              >
                <Text style={styles.heroBtnText}>Ver Playoffs & Cupos »</Text>
              </TouchableOpacity>
            </View>
            <Image
              source={require('../../../assets/league/sele_u19M.jpg')}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </GlassCard>

        {/* Accesos rápidos */}
        <View style={styles.quickGrid}>
          {quickLinks.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.quickItem}
              onPress={item.onPress}
            >
              <View
                style={[
                  styles.quickIcon,
                  { backgroundColor: 'rgba(255,255,255,0.06)' },
                ]}
              >
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <FlyerCarousel news={news} />  
        {/* Partidos destacados */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{featuredMatches.title}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Matches')}>
            <Text style={styles.sectionLink}>Ver todos</Text>
          </TouchableOpacity>
        </View>

        {featuredMatches.items.map((m) => {
          const home = teamMap.get(m.homeTeamId);
          const away = teamMap.get(m.awayTeamId);
          const dt = new Date(m.playedAt);
          return (
            <TouchableOpacity
              key={m.id}
              onPress={() => navigation.navigate('MatchDetail', { matchId: m.id })}
            >
              <GlassCard style={styles.matchCard}>
                <View style={styles.matchTop}>
                  <Text style={styles.matchMeta}>
                    {TEAM_CATEGORIES[home?.category ?? 'hombres']} •{' '}
                    {dt.toLocaleDateString('es-PE')} {dt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <StatusBadge status={m.status} />
                </View>
                <View style={styles.matchTeams}>
                  <View style={styles.teamSide}>
                    <TeamBadge team={home} size={32} />
                    <Text style={styles.teamName} numberOfLines={1}>
                      {home?.name ?? 'Local'}
                    </Text>
                  </View>
                  <Text style={styles.scoreText}>
                    {m.status === 'scheduled'
                      ? 'VS'
                      : `${m.homeScore ?? 0} - ${m.awayScore ?? 0}`}
                  </Text>
                  <View style={[styles.teamSide, { justifyContent: 'flex-end' }]}>
                    <Text
                      style={[styles.teamName, { textAlign: 'right' }]}
                      numberOfLines={1}
                    >
                      {away?.name ?? 'Visita'}
                    </Text>
                    <TeamBadge team={away} size={32} />
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          );
        })}

        {/* Mini Tabla FIBA */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tabla FIBA — Hombres</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Standings')}>
            <Text style={styles.sectionLink}>Tabla completa</Text>
          </TouchableOpacity>
        </View>
        <GlassCard>
          <View style={styles.tableHead}>
            <Text style={[styles.th, { width: 28 }]}>#</Text>
            <Text style={[styles.th, { flex: 1, textAlign: 'left' }]}>EQUIPO</Text>
            <Text style={[styles.th, { width: 32 }]}>PJ</Text>
            <Text style={[styles.th, { width: 32 }]}>DIF</Text>
            <Text style={[styles.th, { width: 38, color: COLORS.gold }]}>PTS</Text>
          </View>
          {topStandings.map((row, idx) => (
            <View key={row.teamId} style={styles.tableRow}>
              <Text style={[styles.td, { width: 28, fontWeight: '700' }]}>
                {idx + 1}
              </Text>
              <Text
                style={[styles.td, { flex: 1, textAlign: 'left', fontWeight: '600' }]}
                numberOfLines={1}
              >
                {row.equipo}
              </Text>
              <Text style={[styles.td, { width: 32 }]}>{row.pj}</Text>
              <Text style={[styles.td, { width: 32 }]}>
                {row.dif > 0 ? `+${row.dif}` : row.dif}
              </Text>
              <Text
                style={[
                  styles.td,
                  { width: 38, color: COLORS.gold, fontWeight: '800' },
                ]}
              >
                {row.puntos}
              </Text>
            </View>
          ))}
        </GlassCard>

        {/* Últimas Noticias */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Últimas Noticias</Text>
          <TouchableOpacity onPress={() => navigation.navigate('News')}>
            <Text style={styles.sectionLink}>Ver portal</Text>
          </TouchableOpacity>
        </View>
        {latestNews.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => navigation.navigate('NewsDetail', { newsId: item.id })}
          >
            <GlassCard style={{ gap: 4 }}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              {item.excerpt ? (
                <Text style={styles.newsExcerpt} numberOfLines={2}>
                  {item.excerpt}
                </Text>
              ) : null}
              <Text style={styles.newsMeta}>
                {item.authorName ?? 'Prensa Liga'} •{' '}
                {new Date(item.publishedAt ?? item.createdAt).toLocaleDateString('es-PE')}
              </Text>
            </GlassCard>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  accountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  accountBtnText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  heroCard: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(228, 121, 53, 0.12)',
  },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.gold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  heroBadgeText: { color: '#0F172A', fontSize: 10, fontWeight: '900' },
  heroTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  heroDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  heroBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 4,
  },
  heroBtnText: { color: '#1C0D06', fontSize: 12, fontWeight: '800' },
  heroImage: { width: 92, height: 112, borderRadius: 12 },
  quickGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  quickItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 14,
    paddingVertical: 12,
    gap: 6,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  sectionLink: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  matchCard: { gap: 10 },
  matchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  matchMeta: { color: COLORS.textSecondary, fontSize: 11 },
  matchTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  teamSide: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  teamName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', flex: 1 },
  scoreText: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '900',
    minWidth: 56,
    textAlign: 'center',
  },
  tableHead: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingBottom: 6,
    marginBottom: 4,
  },
  th: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
  td: { color: COLORS.textPrimary, fontSize: 12, textAlign: 'center' },
  newsTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  newsExcerpt: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  newsMeta: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
});
