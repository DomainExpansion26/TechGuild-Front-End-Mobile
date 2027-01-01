import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldCheck, Users, Wallet, Compass } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandLogo, PrimaryButton, SecondaryButton } from '../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const HIGHLIGHTS = [
  { icon: ShieldCheck, title: 'Verified Trust Ranks', desc: 'Grow from Rank F to SSS with verified identity and milestones.' },
  { icon: Wallet, title: 'Escrow-Protected Payments', desc: 'Fund milestones with Razorpay and release payouts with confidence.' },
  { icon: Users, title: 'Party Collaboration', desc: 'Form specialized parties to tackle complex quests together.' },
];

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.midnight, COLORS.deepNavy, COLORS.brandBlue]}
        style={[styles.hero, { paddingTop: insets.top + SPACING.xl }]}
      >
        <BrandLogo size={32} inverted />
        <Text style={styles.heroTitle}>Build, collaborate, and earn with verified trust.</Text>
        <Text style={styles.heroSub}>
          The native TechGuild platform for Freelancers, Clients, and Agencies.
        </Text>
        <Image
          source={require('../../assets/images/hero.png')}
          style={styles.heroImg}
          resizeMode="contain"
        />
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 16) + SPACING.lg }]}
        showsVerticalScrollIndicator={false}
      >
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <View key={item.title} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Icon size={20} color={COLORS.brandBlue} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </View>
            </View>
          );
        })}

        <View style={styles.ctaGroup}>
          <PrimaryButton
            title="Create Account"
            onPress={() => navigation.navigate('Register')}
            size="lg"
          />
          <SecondaryButton
            title="Sign In"
            onPress={() => navigation.navigate('Login')}
            size="lg"
          />
          <SecondaryButton
            title="Browse Public Quests"
            icon={<Compass size={18} color={COLORS.brandBlue} />}
            onPress={() => navigation.navigate('PublicQuestBoard')}
            size="md"
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  hero: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: RADIUS.xxxl,
    borderBottomRightRadius: RADIUS.xxxl,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZE.titleLg,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.xl,
    lineHeight: 34,
  },
  heroSub: {
    color: COLORS.lightBlue,
    fontSize: FONT_SIZE.md,
    marginTop: SPACING.sm,
    lineHeight: 21,
  },
  heroImg: {
    width: '100%',
    height: 150,
    marginTop: SPACING.md,
  },
  body: {
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  featureRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    padding: SPACING.mdLg,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
  },
  featureDesc: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  ctaGroup: {
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
});
