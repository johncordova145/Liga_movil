import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GlassCard } from '../../components/LeagueUI';
import { useLeague } from '../../context/LeagueContext';
import { COLORS, ROLE_LABELS } from '../../theme/colors';
import { UserRole } from '../../types/models';

const ROLES: UserRole[] = ['admin', 'planillero', 'user'];

export const AdminUsersScreen: React.FC = () => {
  const { users, currentUser, updateUserRole } = useLeague();

  const handleChangeRole = async (userId: string, role: UserRole) => {
    try {
      await updateUserRole(userId, role);
      Alert.alert('Actualizado', `Rol cambiado a ${ROLE_LABELS[role]}.`);
    } catch (e: any) {
      Alert.alert('Bloqueado', e?.message ?? 'No se pudo cambiar el rol.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <GlassCard>
        <Text style={styles.headerTitle}>Gestión de Usuarios y Roles (HU-07)</Text>
        <Text style={styles.sub}>
          Asigna roles de Administrador, Planillero o Aficionado. No puedes
          retirarte tu propio rol admin.
        </Text>
      </GlassCard>

      {users.map((u) => (
        <GlassCard key={u.id} style={{ gap: 8 }}>
          <View>
            <Text style={styles.name}>
              {u.name} {u.id === currentUser?.id ? '(Tú)' : ''}
            </Text>
            <Text style={styles.email}>{u.email}</Text>
          </View>
          <View style={styles.rolesRow}>
            {ROLES.map((r) => {
              const active = u.role === r;
              return (
                <TouchableOpacity
                  key={r}
                  onPress={() => handleChangeRole(u.id, r)}
                  style={[styles.roleChip, active && styles.roleChipActive]}
                >
                  <Text
                    style={[
                      styles.roleChipText,
                      active && styles.roleChipTextActive,
                    ]}
                  >
                    {ROLE_LABELS[r]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgRoot },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  headerTitle: { color: COLORS.gold, fontSize: 16, fontWeight: '800' },
  sub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 4 },
  name: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  email: { color: COLORS.textSecondary, fontSize: 12 },
  rolesRow: { flexDirection: 'row', gap: 8 },
  roleChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  roleChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  roleChipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  roleChipTextActive: { color: '#1C0D06' },
});
