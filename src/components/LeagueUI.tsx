import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { MatchStatus, MATCH_STATUSES, Team } from '../types/models';

export const LeagueHeader: React.FC<{
  title: string;
  subtitle?: string;
  isFirebaseMode?: boolean;
  rightAction?: React.ReactNode;
}> = ({ title, subtitle, isFirebaseMode, rightAction }) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      <Image
        source={require('../../assets/league/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.subtitleRow}>
          {subtitle ? (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          {isFirebaseMode !== undefined ? (
            <View
              style={[
                styles.modeBadge,
                {
                  backgroundColor: isFirebaseMode
                    ? COLORS.successBg
                    : COLORS.warningBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  { color: isFirebaseMode ? COLORS.success : COLORS.warning },
                ]}
              >
                {isFirebaseMode ? 'Firebase Cloud' : 'Demo Local'}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
    {rightAction}
  </View>
);

export const GlassCard: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
}> = ({ children, style }) => (
  <View style={[styles.glassCard, style]}>{children}</View>
);

export const StatusBadge: React.FC<{ status: MatchStatus | 'pending' }> = ({
  status,
}) => {
  const map: Record<string, { bg: string; fg: string; label: string }> = {
    live: { bg: COLORS.dangerBg, fg: COLORS.danger, label: 'EN VIVO' },
    finished: {
      bg: COLORS.successBg,
      fg: COLORS.success,
      label: MATCH_STATUSES.finished,
    },
    scheduled: {
      bg: COLORS.infoBg,
      fg: COLORS.info,
      label: MATCH_STATUSES.scheduled,
    },
    pending: {
      bg: 'rgba(148,163,184,0.16)',
      fg: COLORS.textSecondary,
      label: 'Por definir',
    },
  };
  const cfg = map[status] ?? map.scheduled;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.badgeText, { color: cfg.fg }]}>{cfg.label}</Text>
    </View>
  );
};

export const TeamBadge: React.FC<{ team?: Team | null; size?: number }> = ({
  team,
  size = 36,
}) => {
  if (team?.flagUrl) {
    return (
      <Image
        source={{ uri: team.flagUrl }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: COLORS.bgCardAlt,
        }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: 'rgba(228, 121, 53, 0.2)',
        borderWidth: 1,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: COLORS.gold, fontWeight: '800', fontSize: size * 0.32 }}>
        {team?.code ?? 'TBD'}
      </Text>
    </View>
  );
};

export const FilterChips: React.FC<{
  options: { key: string; label: string }[];
  selected: string;
  onSelect: (key: string) => void;
}> = ({ options, selected, onSelect }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.chipsContainer}
  >
    {options.map((opt) => {
      const active = opt.key === selected;
      return (
        <TouchableOpacity
          key={opt.key}
          onPress={() => onSelect(opt.key)}
          style={[styles.chip, active && styles.chipActive]}
        >
          <Text style={[styles.chipText, active && styles.chipTextActive]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

export const EmptyState: React.FC<{
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}> = ({ icon = 'basketball-outline', title, description }) => (
  <GlassCard style={styles.emptyBox}>
    <Ionicons name={icon} size={36} color={COLORS.primary} />
    <Text style={styles.emptyTitle}>{title}</Text>
    {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
  </GlassCard>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 8,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  modeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  modeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  glassCard: {
    backgroundColor: COLORS.glassBg,
    borderColor: COLORS.glassBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chipsContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#1C0D06',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
});
