import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, GlassCard, LeagueHeader } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS, ROLE_LABELS } from '../../theme/colors';

export const AdminDashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    currentUser,
    canAccessAdmin,
    isAdmin,
    isFirebaseMode,
    teams,
    players,
    matches,
    news,
    playoffs,
    users,
    seedCloudData,
    resetDemoData,
  } = useLeague();
  const [seeding, setSeeding] = useState(false);

  if (!canAccessAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <LeagueHeader
          title="PANEL ADMINISTRATIVO"
          subtitle="Acceso Protegido (403)"
          isFirebaseMode={isFirebaseMode}
        />
        <View style={{ padding: 16 }}>
          <EmptyState
            icon="lock-closed"
            title="Acceso Denegado (403)"
            description="Inicia sesión con una cuenta de Administrador o Planillero."
          />
        </View>
      </SafeAreaView>
    );
  }

  const liveCount = matches.filter((m) => m.status === 'live').length;
  const draftsCount = news.filter((n) => !n.publishedAt).length;

  const kpis = [
    { label: 'Equipos', value: teams.length, color: COLORS.purple, sub: 'Clubes inscritos' },
    { label: 'Jugadores', value: players.length, color: COLORS.primary, sub: 'Plantillas activas' },
    { label: 'Partidos', value: matches.length, color: COLORS.gold, sub: `${liveCount} en vivo` },
    { label: 'Noticias', value: news.length, color: COLORS.success, sub: `${draftsCount} borradores` },
  ];

  const modules: {
    title: string;
    desc: string;
    icon: keyof typeof Ionicons.glyphMap;
    route: string;
    adminOnly?: boolean;
  }[] = [
    {
      title: 'Partidos y Planillas (HU-01 / HU-04)',
      desc: 'Programar encuentros, marcadores y estadísticas individuales',
      icon: 'basketball-outline',
      route: 'AdminMatches',
    },
    {
      title: 'Jugadores e Importación CSV (HU-10)',
      desc: 'Alta individual, plantilla CSV y carga masiva',
      icon: 'people-outline',
      route: 'AdminPlayers',
    },
    {
      title: 'Equipos y Roster (HU-03)',
      desc: 'Clubes, categorías, escudos en Firebase Storage y plantillas',
      icon: 'shield-outline',
      route: 'AdminTeams',
      adminOnly: true,
    },
    {
      title: 'Playoffs Macrorregional (HU-02)',
      desc: 'Generar Top 4 FIBA, registrar cruces sin empate y campeón',
      icon: 'trophy-outline',
      route: 'AdminPlayoffs',
      adminOnly: true,
    },
    {
      title: 'Noticias Oficiales (HU-03)',
      desc: 'Publicar artículos y banners en la nube',
      icon: 'newspaper-outline',
      route: 'AdminNews',
      adminOnly: true,
    },
    {
      title: 'Usuarios y Roles (HU-07 / HU-11)',
      desc: `${users.length} cuentas registradas (admin / planillero / user)`,
      icon: 'key-outline',
      route: 'AdminUsers',
      adminOnly: true,
    },
  ];

  const handleSeed = async () => {
    try {
      setSeeding(true);
      if (isFirebaseMode) {
        await seedCloudData();
        Alert.alert(
          'Firebase Poblado',
          'Se subieron los equipos, jugadores, partidos, estadísticas y noticias iniciales a Firestore.'
        );
      } else {
        await resetDemoData();
        Alert.alert('Datos Restaurados', 'Se restauró el dataset demo local.');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo poblar la base.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="PANEL INSTITUCIONAL"
        subtitle={`${currentUser?.name ?? ''} (${ROLE_LABELS[currentUser?.role ?? 'user']})`}
        isFirebaseMode={isFirebaseMode}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Overview (HU-12)</Text>
        <View style={styles.kpiGrid}>
          {kpis.map((k) => (
            <GlassCard key={k.label} style={styles.kpiCard}>
              <View style={[styles.kpiDot, { backgroundColor: k.color }]} />
              <Text style={styles.kpiLabel}>{k.label}</Text>
              <Text style={styles.kpiVal}>{k.value}</Text>
              <Text style={styles.kpiSub}>{k.sub}</Text>
            </GlassCard>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Módulos de Gestión</Text>
        {modules
          .filter((m) => !m.adminOnly || isAdmin)
          .map((m) => (
            <TouchableOpacity
              key={m.route}
              onPress={() => navigation.navigate(m.route)}
            >
              <GlassCard style={styles.modCard}>
                <View style={styles.modIcon}>
                  <Ionicons name={m.icon} size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modTitle}>{m.title}</Text>
                  <Text style={styles.modDesc}>{m.desc}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.textSecondary}
                />
              </GlassCard>
            </TouchableOpacity>
          ))}

        {isAdmin ? (
          <GlassCard style={{ gap: 8, marginTop: 6 }}>
            <Text style={styles.modTitle}>
              {isFirebaseMode
                ? 'Sincronización Inicial Cloud Firestore'
                : 'Datos de Demostración Local'}
            </Text>
            <Text style={styles.modDesc}>
              {isFirebaseMode
                ? 'Sube los equipos, jugadores, partidos, estadísticas y noticias iniciales a tu proyecto Firebase.'
                : 'Restaura los datos iniciales de la Liga de Abancay en el almacenamiento local.'}
            </Text>
            <Text style={styles.modDesc}>
              Playoffs activos: {playoffs.length} cruces.
            </Text>
            <TouchableOpacity
              disabled={seeding}
              style={styles.seedBtn}
              onPress={handleSeed}
            >
              <Ionicons name="cloud-upload-outline" size={18} color="#1C0D06" />
              <Text style={styles.seedBtnText}>
                {seeding
                  ? 'Procesando...'
                  : isFirebaseMode
                  ? 'Poblar Cloud Firestore (Seed)'
                  : 'Restaurar Dataset Inicial'}
              </Text>
            </TouchableOpacity>
          </GlassCard>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: { width: '48%', gap: 4 },
  kpiDot: { width: 12, height: 12, borderRadius: 6, marginBottom: 4 },
  kpiLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  kpiVal: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '900' },
  kpiSub: { color: COLORS.success, fontSize: 11 },
  modCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  modIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(228,121,53,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  modDesc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  seedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.gold,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 4,
  },
  seedBtnText: { color: '#1C0D06', fontWeight: '800', fontSize: 13 },
});
