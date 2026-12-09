import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { LeagueProvider, useLeague } from './src/context/LeagueContext';
import { COLORS } from './src/theme/colors';

import { HomeScreen } from './src/screens/public/HomeScreen';
import { MatchesScreen } from './src/screens/public/MatchesScreen';
import { CalendarScreen } from './src/screens/public/CalendarScreen';
import { StandingsScreen } from './src/screens/public/StandingsScreen';
import { PlayoffsScreen } from './src/screens/public/PlayoffsScreen';
import { TeamsScreen } from './src/screens/public/TeamsScreen';
import { TeamDetailScreen } from './src/screens/public/TeamDetailScreen';
import { LeadersScreen } from './src/screens/public/LeadersScreen';
import { NewsScreen } from './src/screens/public/NewsScreen';
import { NewsDetailScreen } from './src/screens/public/NewsDetailScreen';
import { MatchDetailScreen } from './src/screens/public/MatchDetailScreen';
import { AuthScreen } from './src/screens/auth/AuthScreen';

import { AdminDashboardScreen } from './src/screens/admin/AdminDashboardScreen';
import { AdminMatchesScreen } from './src/screens/admin/AdminMatchesScreen';
import { AdminMatchStatsScreen } from './src/screens/admin/AdminMatchStatsScreen';
import { AdminPlayersScreen } from './src/screens/admin/AdminPlayersScreen';
import { AdminTeamsScreen } from './src/screens/admin/AdminTeamsScreen';
import { AdminPlayoffsScreen } from './src/screens/admin/AdminPlayoffsScreen';
import { AdminNewsScreen } from './src/screens/admin/AdminNewsScreen';
import { AdminUsersScreen } from './src/screens/admin/AdminUsersScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const NavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.bgRoot,
    card: COLORS.bgSurface,
    text: COLORS.textPrimary,
    border: COLORS.borderSubtle,
    primary: COLORS.primary,
  },
};

function MainTabs() {
  const { canAccessAdmin } = useLeague();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.bgSurface,
          borderTopColor: COLORS.borderSubtle,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home-outline',
            Matches: 'basketball-outline',
            Standings: 'podium-outline',
            News: 'newspaper-outline',
            Auth: 'person-outline',
            AdminPanel: 'shield-checkmark-outline',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Inicio' }} />
      <Tab.Screen name="Matches" component={MatchesScreen} options={{ title: 'Partidos' }} />
      <Tab.Screen name="Standings" component={StandingsScreen} options={{ title: 'Tabla' }} />
      <Tab.Screen name="News" component={NewsScreen} options={{ title: 'Noticias' }} />
      {canAccessAdmin ? (
        <Tab.Screen
          name="AdminPanel"
          component={AdminDashboardScreen}
          options={{ title: 'Admin' }}
        />
      ) : null}
      <Tab.Screen name="Auth" component={AuthScreen} options={{ title: 'Cuenta' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { loading } = useLeague();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bgRoot,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NavTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.bgSurface },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: { fontWeight: '800' },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Playoffs"
          component={PlayoffsScreen}
          options={{ title: 'Playoffs y Macrorregional' }}
        />
        <Stack.Screen
          name="Teams"
          component={TeamsScreen}
          options={{ title: 'Equipos y Plantillas' }}
        />
        <Stack.Screen
          name="TeamDetail"
          component={TeamDetailScreen}
          options={{ title: 'Plantilla Oficial' }}
        />
        <Stack.Screen
          name="Leaders"
          component={LeadersScreen}
          options={{ title: 'Ranking de Líderes' }}
        />
        <Stack.Screen
          name="Calendar"
          component={CalendarScreen}
          options={{ title: 'Calendario Oficial' }}
        />
        <Stack.Screen
          name="MatchDetail"
          component={MatchDetailScreen}
          options={{ title: 'Planilla del Partido' }}
        />
        <Stack.Screen
          name="NewsDetail"
          component={NewsDetailScreen}
          options={{ title: 'Detalle de Noticia' }}
        />

        {/* Rutas Admin / Planillero */}
        <Stack.Screen
          name="AdminMatches"
          component={AdminMatchesScreen}
          options={{ title: 'Gestión de Partidos' }}
        />
        <Stack.Screen
          name="AdminMatchStats"
          component={AdminMatchStatsScreen}
          options={{ title: 'Planilla de Estadísticas' }}
        />
        <Stack.Screen
          name="AdminPlayers"
          component={AdminPlayersScreen}
          options={{ title: 'Jugadores y CSV' }}
        />
        <Stack.Screen
          name="AdminTeams"
          component={AdminTeamsScreen}
          options={{ title: 'Gestión de Equipos' }}
        />
        <Stack.Screen
          name="AdminPlayoffs"
          component={AdminPlayoffsScreen}
          options={{ title: 'Gestión de Playoffs' }}
        />
        <Stack.Screen
          name="AdminNews"
          component={AdminNewsScreen}
          options={{ title: 'Gestión de Noticias' }}
        />
        <Stack.Screen
          name="AdminUsers"
          component={AdminUsersScreen}
          options={{ title: 'Usuarios y Roles' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    ionicons: require('./assets/fonts/Ionicons.ttf'),
    Ionicons: require('./assets/fonts/Ionicons.ttf'),
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bgRoot,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <LeagueProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </LeagueProvider>
    </SafeAreaProvider>
  );
}