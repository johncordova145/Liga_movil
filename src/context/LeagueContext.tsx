import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';
import { isFirebaseConfigured } from '../config/firebase';
import {
  firebaseLogin,
  firebaseLogout,
  firebaseRegister,
  firestoreClearCollection,
  firestoreRemove,
  firestoreUpdateUserRole,
  firestoreUpsert,
  loadLocalState,
  LocalDbState,
  makeId,
  saveLocalState,
  seedFirestoreDatabase,
  slugify,
  subscribeFirebaseAuth,
  subscribeFirestoreCollections,
  uploadImageAsset,
} from '../services/leagueRepository';
import {
  applyPlayoffResult,
  buildInitialPlayoffBracket,
} from '../services/playoffService';
import {
  GameMatch,
  NewsArticle,
  Player,
  PlayerMatchStat,
  PlayoffMatch,
  Team,
  UserProfile,
  UserRole,
} from '../types/models';

interface LeagueContextValue {
  loading: boolean;
  isFirebaseMode: boolean;
  teams: Team[];
  players: Player[];
  matches: GameMatch[];
  stats: PlayerMatchStat[];
  playoffs: PlayoffMatch[];
  news: NewsArticle[];
  users: UserProfile[];
  currentUser: UserProfile | null;
  canAccessAdmin: boolean;
  isAdmin: boolean;

  // Auth (HU-07 / HU-11)
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserRole: (userId: string, role: UserRole) => Promise<void>;

  // Teams & Roster (HU-03)
  saveTeam: (input: Omit<Team, 'id'> & { id?: string; localFlagUri?: string | null }) => Promise<void>;
  deleteTeam: (teamId: string) => Promise<void>;

  // Players & CSV (HU-03 / HU-10)
  savePlayer: (input: Omit<Player, 'id'> & { id?: string }) => Promise<void>;
  importPlayersBatch: (playersToAdd: Omit<Player, 'id'>[]) => Promise<void>;
  deletePlayer: (playerId: string) => Promise<void>;

  // Matches & Stats (HU-01 / HU-04 / HU-06)
  saveMatch: (input: Omit<GameMatch, 'id'> & { id?: string }) => Promise<void>;
  deleteMatch: (matchId: string) => Promise<void>;
  saveMatchStats: (
    matchId: string,
    entries: Omit<PlayerMatchStat, 'id' | 'gameMatchId'>[]
  ) => Promise<{ warnings: string[] }>;

  // Playoffs (HU-02)
  generatePlayoffs: () => Promise<void>;
  recordPlayoffResult: (
    matchId: string,
    homeScore: number,
    awayScore: number,
    notes?: string | null
  ) => Promise<void>;
  resetPlayoffs: () => Promise<void>;

  // News (HU-03)
  saveNews: (
    input: {
      id?: string;
      title: string;
      excerpt?: string | null;
      content: string;
      isPublished: boolean;
      localImageUri?: string | null;
      existingImageUrl?: string | null;
    }
  ) => Promise<void>;
  deleteNews: (newsId: string) => Promise<void>;

  // Seed Cloud
  seedCloudData: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const LeagueContext = createContext<LeagueContextValue | null>(null);

export const LeagueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<GameMatch[]>([]);
  const [stats, setStats] = useState<PlayerMatchStat[]>([]);
  const [playoffs, setPlayoffs] = useState<PlayoffMatch[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [users, setUsers] = useState<(UserProfile & { demoPassword?: string })[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubAuth = subscribeFirebaseAuth((user) => {
        setCurrentUser(user);
      });
      const unsubCols = subscribeFirestoreCollections({
        onTeams: (d) => {
          setTeams(d);
          setLoading(false);
        },
        onPlayers: setPlayers,
        onMatches: setMatches,
        onStats: setStats,
        onPlayoffs: setPlayoffs,
        onNews: setNews,
        onUsers: setUsers,
        onError: () => setLoading(false),
      });
      return () => {
        unsubAuth();
        unsubCols();
      };
    } else {
      loadLocalState().then((st) => {
        setTeams(st.teams);
        setPlayers(st.players);
        setMatches(st.matches);
        setStats(st.stats);
        setPlayoffs(st.playoffs);
        setNews(st.news);
        setUsers(st.users);
        const found = st.users.find((u) => u.id === st.currentUserId) ?? null;
        setCurrentUser(found);
        setLoading(false);
      });
    }
  }, []);

  const persistLocal = async (patch: Partial<LocalDbState>) => {
    const prev = await loadLocalState();
    const next: LocalDbState = { ...prev, ...patch };
    await saveLocalState(next);
  };

  const login = async (email: string, password: string) => {
    if (isFirebaseConfigured) {
      await firebaseLogin(email, password);
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found || (found.demoPassword && found.demoPassword !== password)) {
      throw new Error('Las credenciales ingresadas no coinciden con nuestros registros.');
    }
    setCurrentUser(found);
    await persistLocal({ currentUserId: found.id });
  };

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase no está activo en este entorno.');
    }
    if (Platform.OS !== 'web') {
      throw new Error(
        'El acceso con Google está disponible en la versión web. En móvil usa correo y contraseña.'
      );
    }

    const firebaseAuth = getAuth();
    const firestoreDb = getFirestore();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const credential = await signInWithPopup(firebaseAuth, provider);
    const fbUser = credential.user;

    const userRef = doc(firestoreDb, 'users', fbUser.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const profile: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || 'Usuario Google',
        email: (fbUser.email ?? '').toLowerCase(),
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      await setDoc(userRef, profile);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.');
    }
    if (isFirebaseConfigured) {
      await firebaseRegister(name, email, password);
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('Este correo ya está registrado en la liga.');
    }
    const newUser: UserProfile & { demoPassword?: string } = {
      id: makeId('user'),
      name: name.trim(),
      email: cleanEmail,
      role: 'user',
      createdAt: new Date().toISOString(),
      demoPassword: password,
    };
    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    setCurrentUser(newUser);
    await persistLocal({ users: nextUsers, currentUserId: newUser.id });
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await firebaseLogout();
      return;
    }
    setCurrentUser(null);
    await persistLocal({ currentUserId: null });
  };

  const updateUserRole = async (userId: string, role: UserRole) => {
    if (currentUser?.id === userId && role !== 'admin') {
      throw new Error('No puedes quitarte tu propio rol de administrador.');
    }
    if (isFirebaseConfigured) {
      await firestoreUpdateUserRole(userId, role);
      return;
    }
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, role } : u));
    setUsers(nextUsers);
    await persistLocal({ users: nextUsers });
  };

  const saveTeam = async (
    input: Omit<Team, 'id'> & { id?: string; localFlagUri?: string | null }
  ) => {
    const code = (input.code || input.name.slice(0, 3)).toUpperCase().slice(0, 3);
    const id = input.id || makeId('team');
    let flagUrl = input.flagUrl ?? null;
    if (input.localFlagUri) {
      flagUrl = await uploadImageAsset('teams', input.localFlagUri);
    }

    const record: Team = {
      id,
      name: input.name.trim(),
      code,
      category: input.category,
      zone: input.zone?.trim() || 'Zona A',
      city: input.city?.trim() || 'Abancay',
      coach: input.coach?.trim() || '',
      founded: input.founded ?? null,
      flagUrl,
    };

    if (isFirebaseConfigured) {
      await firestoreUpsert('teams', id, record as unknown as Record<string, unknown>);
      return;
    }
    const exists = teams.some((t) => t.id === id);
    const next = exists ? teams.map((t) => (t.id === id ? record : t)) : [...teams, record];
    setTeams(next);
    await persistLocal({ teams: next });
  };

  const deleteTeam = async (teamId: string) => {
    const hasMatches = matches.some(
      (m) => m.homeTeamId === teamId || m.awayTeamId === teamId
    );
    if (hasMatches) {
      throw new Error('No puedes eliminar un equipo que ya tiene partidos registrados.');
    }
    if (isFirebaseConfigured) {
      await firestoreRemove('teams', teamId);
      return;
    }
    const nextTeams = teams.filter((t) => t.id !== teamId);
    const nextPlayers = players.filter((p) => p.teamId !== teamId);
    setTeams(nextTeams);
    setPlayers(nextPlayers);
    await persistLocal({ teams: nextTeams, players: nextPlayers });
  };

  const savePlayer = async (input: Omit<Player, 'id'> & { id?: string }) => {
    const duplicate = players.some(
      (p) =>
        p.teamId === input.teamId &&
        Number(p.jerseyNumber) === Number(input.jerseyNumber) &&
        p.id !== input.id
    );
    if (duplicate) {
      throw new Error(`Ya existe un jugador con el dorsal #${input.jerseyNumber} en este equipo.`);
    }

    const id = input.id || makeId('pl');
    const record: Player = {
      id,
      teamId: input.teamId,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      jerseyNumber: Number(input.jerseyNumber),
      position: input.position,
      heightCm: input.heightCm ?? null,
      birthdate: input.birthdate ?? null,
      photoUrl: input.photoUrl ?? null,
    };

    if (isFirebaseConfigured) {
      await firestoreUpsert('players', id, record as unknown as Record<string, unknown>);
      return;
    }
    const exists = players.some((p) => p.id === id);
    const next = exists ? players.map((p) => (p.id === id ? record : p)) : [...players, record];
    setPlayers(next);
    await persistLocal({ players: next });
  };

  const importPlayersBatch = async (playersToAdd: Omit<Player, 'id'>[]) => {
    const created: Player[] = playersToAdd.map((p) => ({
      ...p,
      id: makeId('pl'),
    }));

    if (isFirebaseConfigured) {
      await Promise.all(
        created.map((p) =>
          firestoreUpsert('players', p.id, p as unknown as Record<string, unknown>)
        )
      );
      return;
    }
    const next = [...players, ...created];
    setPlayers(next);
    await persistLocal({ players: next });
  };

  const deletePlayer = async (playerId: string) => {
    if (isFirebaseConfigured) {
      await firestoreRemove('players', playerId);
      return;
    }
    const next = players.filter((p) => p.id !== playerId);
    setPlayers(next);
    await persistLocal({ players: next });
  };

  const saveMatch = async (input: Omit<GameMatch, 'id'> & { id?: string }) => {
    if (input.homeTeamId === input.awayTeamId) {
      throw new Error('El equipo local y visitante deben ser diferentes.');
    }
    const home = teams.find((t) => t.id === input.homeTeamId);
    const away = teams.find((t) => t.id === input.awayTeamId);
    if (home && away && home.category !== away.category) {
      throw new Error('Los dos equipos deben pertenecer a la misma categoría.');
    }
    if (
      input.status === 'finished' &&
      Number(input.homeScore ?? 0) === Number(input.awayScore ?? 0)
    ) {
      throw new Error('Un partido finalizado en básquetbol no puede terminar empatado.');
    }

    const id = input.id || makeId('match');
    const record: GameMatch = {
      id,
      homeTeamId: input.homeTeamId,
      awayTeamId: input.awayTeamId,
      playedAt: input.playedAt,
      stage: input.stage?.trim() || 'Fase Regular',
      venue: input.venue?.trim() || 'Coliseo Cerrado de Abancay',
      status: input.status,
      homeScore: input.status === 'scheduled' ? null : Number(input.homeScore ?? 0),
      awayScore: input.status === 'scheduled' ? null : Number(input.awayScore ?? 0),
      notes: input.notes ?? null,
    };

    if (isFirebaseConfigured) {
      await firestoreUpsert('matches', id, record as unknown as Record<string, unknown>);
      return;
    }
    const exists = matches.some((m) => m.id === id);
    const next = exists ? matches.map((m) => (m.id === id ? record : m)) : [...matches, record];
    setMatches(next);
    await persistLocal({ matches: next });
  };

  const deleteMatch = async (matchId: string) => {
    if (isFirebaseConfigured) {
      await firestoreRemove('matches', matchId);
      return;
    }
    const nextMatches = matches.filter((m) => m.id !== matchId);
    const nextStats = stats.filter((s) => s.gameMatchId !== matchId);
    setMatches(nextMatches);
    setStats(nextStats);
    await persistLocal({ matches: nextMatches, stats: nextStats });
  };

  const saveMatchStats = async (
    matchId: string,
    entries: Omit<PlayerMatchStat, 'id' | 'gameMatchId'>[]
  ): Promise<{ warnings: string[] }> => {
    const match = matches.find((m) => m.id === matchId);
    if (!match || match.status !== 'finished') {
      throw new Error('Solo se pueden cargar estadísticas en partidos Finalizados.');
    }

    for (const e of entries) {
      if (e.fouls < 0 || e.fouls > 5) {
        throw new Error('Un jugador no puede registrar más de 5 faltas.');
      }
      if (e.points < 0 || e.rebounds < 0 || e.assists < 0) {
        throw new Error('Los puntos, rebotes y asistencias no pueden ser negativos.');
      }
    }

    const updatedRows: PlayerMatchStat[] = entries.map((e) => {
      const existing = stats.find(
        (s) => s.gameMatchId === matchId && s.playerId === e.playerId
      );
      return {
        id: existing?.id ?? makeId('st'),
        gameMatchId: matchId,
        playerId: e.playerId,
        teamId: e.teamId,
        points: e.points,
        rebounds: e.rebounds,
        assists: e.assists,
        fouls: e.fouls,
      };
    });

    if (isFirebaseConfigured) {
      await Promise.all(
        updatedRows.map((row) =>
          firestoreUpsert('player_match_stats', row.id, row as unknown as Record<string, unknown>)
        )
      );
    } else {
      const otherStats = stats.filter((s) => s.gameMatchId !== matchId);
      const next = [...otherStats, ...updatedRows];
      setStats(next);
      await persistLocal({ stats: next });
    }

    const homeSum = updatedRows
      .filter((r) => r.teamId === match.homeTeamId)
      .reduce((acc, r) => acc + r.points, 0);
    const awaySum = updatedRows
      .filter((r) => r.teamId === match.awayTeamId)
      .reduce((acc, r) => acc + r.points, 0);

    const warnings: string[] = [];
    if (match.homeScore !== null && match.homeScore !== undefined && homeSum !== match.homeScore) {
      warnings.push(
        `Local: suma de puntos individuales (${homeSum}) difiere del marcador final (${match.homeScore}).`
      );
    }
    if (match.awayScore !== null && match.awayScore !== undefined && awaySum !== match.awayScore) {
      warnings.push(
        `Visitante: suma de puntos individuales (${awaySum}) difiere del marcador final (${match.awayScore}).`
      );
    }

    return { warnings };
  };

  const generatePlayoffs = async () => {
    const newBracket = buildInitialPlayoffBracket(teams, matches);
    if (isFirebaseConfigured) {
      await firestoreClearCollection('playoff_matches');
      await Promise.all(
        newBracket.map((pm) =>
          firestoreUpsert('playoff_matches', pm.id, pm as unknown as Record<string, unknown>)
        )
      );
      return;
    }
    setPlayoffs(newBracket);
    await persistLocal({ playoffs: newBracket });
  };

  const recordPlayoffResult = async (
    matchId: string,
    homeScore: number,
    awayScore: number,
    notes?: string | null
  ) => {
    const next = applyPlayoffResult(playoffs, matchId, homeScore, awayScore, notes);
    if (isFirebaseConfigured) {
      await Promise.all(
        next.map((pm) =>
          firestoreUpsert('playoff_matches', pm.id, pm as unknown as Record<string, unknown>)
        )
      );
      return;
    }
    setPlayoffs(next);
    await persistLocal({ playoffs: next });
  };

  const resetPlayoffs = async () => {
    if (isFirebaseConfigured) {
      await firestoreClearCollection('playoff_matches');
      return;
    }
    setPlayoffs([]);
    await persistLocal({ playoffs: [] });
  };

  const saveNews = async (input: {
    id?: string;
    title: string;
    excerpt?: string | null;
    content: string;
    isPublished: boolean;
    localImageUri?: string | null;
    existingImageUrl?: string | null;
  }) => {
    const id = input.id || makeId('news');
    let imageUrl = input.existingImageUrl ?? null;
    if (input.localImageUri) {
      imageUrl = await uploadImageAsset('news', input.localImageUri);
    }

    const existing = news.find((n) => n.id === id);
    const nowIso = new Date().toISOString();

    const record: NewsArticle = {
      id,
      userId: existing?.userId ?? currentUser?.id ?? 'user-admin-1',
      authorName: existing?.authorName ?? currentUser?.name ?? 'Administrador',
      title: input.title.trim(),
      slug: existing?.slug ?? `${slugify(input.title)}-${Date.now().toString(36)}`,
      excerpt: input.excerpt?.trim() || null,
      content: input.content.trim(),
      imageUrl,
      publishedAt: input.isPublished ? existing?.publishedAt ?? nowIso : null,
      createdAt: existing?.createdAt ?? nowIso,
    };

    if (isFirebaseConfigured) {
      await firestoreUpsert('news', id, record as unknown as Record<string, unknown>);
      return;
    }
    const next = existing ? news.map((n) => (n.id === id ? record : n)) : [record, ...news];
    setNews(next);
    await persistLocal({ news: next });
  };

  const deleteNews = async (newsId: string) => {
    if (isFirebaseConfigured) {
      await firestoreRemove('news', newsId);
      return;
    }
    const next = news.filter((n) => n.id !== newsId);
    setNews(next);
    await persistLocal({ news: next });
  };

  const seedCloudData = async () => {
    await seedFirestoreDatabase();
  };

  const resetDemoData = async () => {
    if (isFirebaseConfigured) {
      await seedFirestoreDatabase();
      return;
    }
    const fresh = await loadLocalState();
    const reset: LocalDbState = {
      ...fresh,
      teams: (await import('../data/seedData')).SEED_TEAMS,
      players: (await import('../data/seedData')).SEED_PLAYERS,
      matches: (await import('../data/seedData')).SEED_MATCHES,
      stats: (await import('../data/seedData')).SEED_STATS,
      playoffs: [],
      news: (await import('../data/seedData')).SEED_NEWS,
    };
    await saveLocalState(reset);
    setTeams(reset.teams);
    setPlayers(reset.players);
    setMatches(reset.matches);
    setStats(reset.stats);
    setPlayoffs(reset.playoffs);
    setNews(reset.news);
  };

  const canAccessAdmin = Boolean(
    currentUser && (currentUser.role === 'admin' || currentUser.role === 'planillero')
  );
  const isAdmin = currentUser?.role === 'admin';

  return (
    <LeagueContext.Provider
      value={{
        loading,
        isFirebaseMode: isFirebaseConfigured,
        teams,
        players,
        matches,
        stats,
        playoffs,
        news,
        users,
        currentUser,
        canAccessAdmin,
        isAdmin,
        login,
        loginWithGoogle,
        register,
        logout,
        updateUserRole,
        saveTeam,
        deleteTeam,
        savePlayer,
        importPlayersBatch,
        deletePlayer,
        saveMatch,
        deleteMatch,
        saveMatchStats,
        generatePlayoffs,
        recordPlayoffResult,
        resetPlayoffs,
        saveNews,
        deleteNews,
        seedCloudData,
        resetDemoData,
      }}
    >
      {children}
    </LeagueContext.Provider>
  );
};

export function useLeague(): LeagueContextValue {
  const ctx = useContext(LeagueContext);
  if (!ctx) {
    throw new Error('useLeague debe usarse dentro de LeagueProvider');
  }
  return ctx;
}