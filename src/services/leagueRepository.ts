import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firestoreDb,
  isFirebaseConfigured,
} from '../config/firebase';
import {
  SEED_MATCHES,
  SEED_NEWS,
  SEED_PLAYERS,
  SEED_PLAYOFFS,
  SEED_STATS,
  SEED_TEAMS,
  SEED_USERS,
} from '../data/seedData';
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

const STORAGE_KEY = '@liga_basquetbol_movil_state_v1';

export interface LocalDbState {
  teams: Team[];
  players: Player[];
  matches: GameMatch[];
  stats: PlayerMatchStat[];
  playoffs: PlayoffMatch[];
  news: NewsArticle[];
  users: (UserProfile & { demoPassword?: string })[];
  currentUserId: string | null;
}

function createInitialState(): LocalDbState {
  return {
    teams: [...SEED_TEAMS],
    players: [...SEED_PLAYERS],
    matches: [...SEED_MATCHES],
    stats: [...SEED_STATS],
    playoffs: [...SEED_PLAYOFFS],
    news: [...SEED_NEWS],
    users: [...SEED_USERS],
    currentUserId: null,
  };
}

export async function loadLocalState(): Promise<LocalDbState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as LocalDbState;
  } catch {
    return createInitialState();
  }
}

export async function saveLocalState(state: LocalDbState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'noticia'
  );
}

/**
 * Convierte una imagen seleccionada a Data URL compacta para guardarla
 * directamente en Firestore (funciona en plan gratuito Spark sin Blaze Storage).
 */
export async function uploadImageAsset(
  _folder: 'teams' | 'news' | 'players',
  uri: string
): Promise<string> {
  if (uri.startsWith('data:image/')) {
    return uri;
  }
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : uri);
      };
      reader.onerror = () => resolve(uri);
      reader.readAsDataURL(blob);
    });
  } catch {
    return uri;
  }
}

/**
 * Sincroniza todas las colecciones iniciales (equipos, jugadores, partidos,
 * estadísticas y noticias) en Cloud Firestore (HU-Seed).
 */
export async function seedFirestoreDatabase(): Promise<void> {
  if (!isFirebaseConfigured || !firestoreDb) {
    throw new Error('Firebase no está configurado en .env');
  }
  const db = firestoreDb;
  const batch = writeBatch(db);

  SEED_TEAMS.forEach((t) => batch.set(doc(db, 'teams', t.id), t));
  SEED_PLAYERS.forEach((p) => batch.set(doc(db, 'players', p.id), p));
  SEED_MATCHES.forEach((m) => batch.set(doc(db, 'matches', m.id), m));
  SEED_STATS.forEach((s) => batch.set(doc(db, 'player_match_stats', s.id), s));
  SEED_NEWS.forEach((n) => batch.set(doc(db, 'news', n.id), n));

  await batch.commit();
}

export function subscribeFirestoreCollections(callbacks: {
  onTeams: (data: Team[]) => void;
  onPlayers: (data: Player[]) => void;
  onMatches: (data: GameMatch[]) => void;
  onStats: (data: PlayerMatchStat[]) => void;
  onPlayoffs: (data: PlayoffMatch[]) => void;
  onNews: (data: NewsArticle[]) => void;
  onUsers: (data: UserProfile[]) => void;
  onError?: (err: Error) => void;
}): () => void {
  if (!firestoreDb) return () => {};
  const db = firestoreDb;

  const unsubs = [
    onSnapshot(
      collection(db, 'teams'),
      (snap) => callbacks.onTeams(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Team))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'players'),
      (snap) => callbacks.onPlayers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Player))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'matches'),
      (snap) => callbacks.onMatches(snap.docs.map((d) => ({ id: d.id, ...d.data() } as GameMatch))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'player_match_stats'),
      (snap) =>
        callbacks.onStats(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PlayerMatchStat))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'playoff_matches'),
      (snap) =>
        callbacks.onPlayoffs(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PlayoffMatch))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'news'),
      (snap) => callbacks.onNews(snap.docs.map((d) => ({ id: d.id, ...d.data() } as NewsArticle))),
      callbacks.onError
    ),
    onSnapshot(
      collection(db, 'users'),
      (snap) => callbacks.onUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserProfile))),
      callbacks.onError
    ),
  ];

  return () => unsubs.forEach((u) => u());
}

export function subscribeFirebaseAuth(
  onUser: (user: UserProfile | null) => void
): () => void {
  if (!firebaseAuth || !firestoreDb) return () => {};
  const auth = firebaseAuth;
  const db = firestoreDb;

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      onUser(null);
      return;
    }
    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      onUser({ id: snap.id, ...snap.data() } as UserProfile);
    } else {
      const profile: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName ?? fbUser.email?.split('@')[0] ?? 'Usuario',
        email: fbUser.email ?? '',
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      await setDoc(userRef, profile);
      onUser(profile);
    }
  });
}

export async function firebaseLogin(email: string, password: string): Promise<void> {
  if (!firebaseAuth) throw new Error('Firebase Auth no disponible');
  await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
}

export async function firebaseRegister(
  name: string,
  email: string,
  password: string
): Promise<UserProfile> {
  if (!firebaseAuth || !firestoreDb) throw new Error('Firebase no disponible');
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  const profile: UserProfile = {
    id: cred.user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: 'user',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(firestoreDb, 'users', cred.user.uid), profile);
  return profile;
}

export async function firebaseLogout(): Promise<void> {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
}

export async function firestoreUpsert(
  colName: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  if (!firestoreDb) return;
  await setDoc(doc(firestoreDb, colName, id), data, { merge: true });
}

export async function firestoreRemove(colName: string, id: string): Promise<void> {
  if (!firestoreDb) return;
  await deleteDoc(doc(firestoreDb, colName, id));
}

export async function firestoreClearCollection(colName: string): Promise<void> {
  if (!firestoreDb) return;
  const snap = await getDocs(collection(firestoreDb, colName));
  const batch = writeBatch(firestoreDb);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

export async function firestoreUpdateUserRole(userId: string, role: UserRole): Promise<void> {
  if (!firestoreDb) return;
  await updateDoc(doc(firestoreDb, 'users', userId), { role });
}
