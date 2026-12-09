import React, { useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, LeagueHeader } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS, ROLE_LABELS } from '../../theme/colors';

export const AuthScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    currentUser,
    isFirebaseMode,
    canAccessAdmin,
    login,
    loginWithGoogle,
    register,
    logout,
  } = useLeague();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSubmit = async () => {
    try {
      setBusy(true);
      if (mode === 'login') {
        if (!email.trim() || !password) {
          throw new Error('Ingresa tu correo y contraseña.');
        }
        await login(email, password);
      } else {
        if (!name.trim()) throw new Error('Ingresa tu nombre completo.');
        if (password !== confirm) {
          throw new Error('La confirmación de contraseña no coincide.');
        }
        await register(name, email, password);
      }
      showMessage('Bienvenido', 'Sesión iniciada correctamente.');
    } catch (e: any) {
      showMessage('Acceso', e?.message ?? 'Error al autenticar.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setBusy(true);
      await loginWithGoogle();
      showMessage('Bienvenido', 'Sesión iniciada con Google.');
    } catch (e: any) {
      showMessage(
        'Acceso con Google',
        e?.message ?? 'No se pudo iniciar sesión con Google.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LeagueHeader
        title="CUENTA Y SEGURIDAD"
        subtitle="Control de acceso por roles (HU-07 / HU-11)"
        isFirebaseMode={isFirebaseMode}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {currentUser ? (
          <GlassCard style={{ gap: 12 }}>
            <View style={styles.profileRow}>
              <View style={styles.avatar}>
                <Ionicons name="basketball" size={28} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{currentUser.name}</Text>
                <Text style={styles.userEmail}>{currentUser.email}</Text>
                <Text style={styles.userRole}>
                  Rol: {ROLE_LABELS[currentUser.role] ?? currentUser.role}
                </Text>
              </View>
            </View>

            {canAccessAdmin ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => navigation.navigate('AdminPanel')}
              >
                <Ionicons name="shield-checkmark" size={18} color="#1C0D06" />
                <Text style={styles.primaryBtnText}>
                  Ir al Panel Administrativo
                </Text>
              </TouchableOpacity>
            ) : (
              <GlassCard style={styles.forbiddenCard}>
                <Text style={styles.forbiddenTitle}>
                  Acceso Restringido (403)
                </Text>
                <Text style={styles.forbiddenDesc}>
                  Tu cuenta tiene rol Aficionado. Solo usuarios Administrador o
                  Planillero pueden acceder al Panel Administrativo.
                </Text>
              </GlassCard>
            )}

            <TouchableOpacity style={styles.dangerBtn} onPress={logout}>
              <Ionicons name="log-out-outline" size={18} color="#fff" />
              <Text style={styles.dangerBtnText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </GlassCard>
        ) : (
          <GlassCard style={{ gap: 12 }}>
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
                onPress={() => setMode('login')}
              >
                <Text
                  style={[
                    styles.tabText,
                    mode === 'login' && styles.tabTextActive,
                  ]}
                >
                  Iniciar Sesión
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tabBtn,
                  mode === 'register' && styles.tabBtnActive,
                ]}
                onPress={() => setMode('register')}
              >
                <Text
                  style={[
                    styles.tabText,
                    mode === 'register' && styles.tabTextActive,
                  ]}
                >
                  Registrarse
                </Text>
              </TouchableOpacity>
            </View>

            {mode === 'register' ? (
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nombre completo"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
              />
            ) : null}

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Correo electrónico"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Contraseña (mín. 8 caracteres)"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              style={styles.input}
            />

            {mode === 'register' ? (
              <TextInput
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Confirmar contraseña"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                style={styles.input}
              />
            ) : null}

            <TouchableOpacity
              disabled={busy}
              style={[styles.primaryBtn, busy && { opacity: 0.6 }]}
              onPress={handleSubmit}
            >
              <Text style={styles.primaryBtnText}>
                {busy
                  ? 'Procesando...'
                  : mode === 'login'
                  ? 'Ingresar a la Liga'
                  : 'Crear Cuenta (Aficionado)'}
              </Text>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o continúa con</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              disabled={busy}
              style={[styles.googleBtn, busy && { opacity: 0.6 }]}
              onPress={handleGoogleLogin}
            >
              <Ionicons name="logo-google" size={18} color="#EA4335" />
              <Text style={styles.googleBtnText}>Continuar con Google</Text>
            </TouchableOpacity>

            {!isFirebaseMode ? (
              <View style={styles.demoBox}>
                <Text style={styles.demoTitle}>
                  Accesos Rápidos (Modo Demo Local):
                </Text>
                <View style={styles.demoRow}>
                  {[
                    { label: 'Admin', mail: 'admin@liga.com' },
                    { label: 'Planillero', mail: 'planillero@liga.com' },
                    { label: 'Aficionado', mail: 'aficionado@liga.com' },
                  ].map((d) => (
                    <TouchableOpacity
                      key={d.mail}
                      style={styles.demoChip}
                      onPress={() => {
                        setMode('login');
                        setEmail(d.mail);
                        setPassword('password123');
                      }}
                    >
                      <Text style={styles.demoChipText}>{d.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(228,121,53,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  userEmail: { color: COLORS.textSecondary, fontSize: 13 },
  userRole: { color: COLORS.gold, fontSize: 12, fontWeight: '700', marginTop: 2 },
  forbiddenCard: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerBg,
    gap: 4,
  },
  forbiddenTitle: { color: COLORS.danger, fontWeight: '800', fontSize: 13 },
  forbiddenDesc: { color: COLORS.textSecondary, fontSize: 12 },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.bgCard,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: '#1C0D06' },
  input: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#1C0D06', fontWeight: '800', fontSize: 14 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  dividerText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 12,
  },
  googleBtnText: {
    color: '#1F1F1F',
    fontWeight: '800',
    fontSize: 14,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#DC2626',
    paddingVertical: 11,
    borderRadius: 12,
  },
  dangerBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  demoBox: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 8,
  },
  demoTitle: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  demoRow: { flexDirection: 'row', gap: 8 },
  demoChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
  },
  demoChipText: { color: COLORS.gold, fontSize: 12, fontWeight: '700' },
});