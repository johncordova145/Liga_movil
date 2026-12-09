import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { NewsArticle } from '../types/models';

export interface FlyerItem {
  id: string;
  title: string;
  subtitle?: string | null;
  tag?: string;
  imageUrl: string;
}

interface FlyerCarouselProps {
  news: NewsArticle[];
  extraFlyers?: FlyerItem[];
  title?: string;
}

export const FlyerCarousel: React.FC<FlyerCarouselProps> = ({
  news,
  extraFlyers = [],
  title = 'Cartelera y Líderes del Torneo',
}) => {
  const [selectedFlyer, setSelectedFlyer] = useState<FlyerItem | null>(null);

  const newsFlyers: FlyerItem[] = news
    .filter((n) => Boolean(n.publishedAt && n.imageUrl))
    .map((n) => ({
      id: n.id,
      title: n.title,
      subtitle: n.excerpt,
      tag: 'OFICIAL',
      imageUrl: n.imageUrl as string,
    }));

  const items = [...extraFlyers, ...newsFlyers];

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Ionicons name="images-outline" size={18} color={COLORS.gold} />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <Text style={styles.counterText}>{items.length} artes</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carouselContent}
      >
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.88}
            style={styles.card}
            onPress={() => setSelectedFlyer(item)}
          >
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.posterImage}
              resizeMode="cover"
            />
            <View style={styles.overlay}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.tag ?? 'TORNEO 2026'}</Text>
              </View>
              <Text numberOfLines={2} style={styles.cardTitle}>
                {item.title}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal
        visible={Boolean(selectedFlyer)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedFlyer(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedFlyer(null)}
        >
          <Pressable style={styles.modalContainer} onPress={() => {}}>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setSelectedFlyer(null)}
            >
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>

            {selectedFlyer ? (
              <>
                <Image
                  source={{ uri: selectedFlyer.imageUrl }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />
                <View style={styles.modalFooter}>
                  <Text style={styles.modalTitle}>{selectedFlyer.title}</Text>
                  {selectedFlyer.subtitle ? (
                    <Text style={styles.modalSub}>{selectedFlyer.subtitle}</Text>
                  ) : null}
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  counterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  carouselContent: {
    gap: 12,
    paddingRight: 8,
  },
  card: {
    width: 220,
    height: 280,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: 'rgba(14, 10, 8, 0.84)',
    gap: 5,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    color: '#1C0D06',
    fontSize: 10,
    fontWeight: '900',
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 17,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(20, 15, 12, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  fullImage: {
    width: '100%',
    height: 440,
    backgroundColor: '#0B0806',
  },
  modalFooter: {
    padding: 14,
    gap: 4,
  },
  modalTitle: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '800',
  },
  modalSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});