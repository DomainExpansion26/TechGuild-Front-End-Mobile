import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  CircleCheck,
  Compass,
  Focus,
  Layers,
  Lock,
  Shield,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandLogo } from '../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SHADOWS, SPACING } from '../../theme';
import type { AuthStackParamList } from '../../navigation/types';

const HERO_BG = require('../../assets/images/hero-bg.jpg');
const QUEST_BOARD_SHOT = require('../../assets/images/quest-board-shot.png');
const TASK_MGMT_SHOT = require('../../assets/images/task-mgmt-shot.png');
const GUILD_CARD_FRONT = require('../../assets/images/guild-card-front.png');
const GUILD_CARD_BACK = require('../../assets/images/guild-card-back.png');
const BRAND_MARK = require('../../assets/images/brand-mark.png');

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const MILESTONES = [
  ['Discovery & Research', '100%'],
  ['Wireframes', '100%'],
  ['UI Design', '62%'],
  ['Prototype', '0%'],
] as const;

const ECO_TILES = [
  { icon: Users, label: 'Freelancer' },
  { icon: Users, label: 'Party' },
  { icon: Building2, label: 'Agency' },
  { icon: UserCheck, label: 'Client' },
  { icon: Star, label: 'Quest' },
  { icon: Shield, label: 'Trust Score' },
] as const;

const SERVICES = [
  {
    icon: BadgeCheck,
    title: 'Verified Talent Network',
    text: 'Connect with trusted freelancers, agencies, and Parties through identity and skill verification.',
  },
  {
    icon: Layers,
    title: 'Smart Quest Collaboration',
    text: 'Manage projects through structured Quests, milestones, timelines, and AI-powered collaboration.',
  },
  {
    icon: Lock,
    title: 'Secure Escrow Payments',
    text: 'Protect every project with milestone-based escrow payments for transparent and secure transactions.',
  },
] as const;

const PRINCIPLES = [
  { n: '01', title: 'Trust', text: 'Build professional relationships through verification and transparent collaboration.' },
  { n: '02', title: 'Collaboration', text: 'Work together with skilled professionals, Parties, Agencies, and Clients.' },
  { n: '03', title: 'Growth', text: 'Earn Trust Points, increase your Rank, and unlock better opportunities.' },
  { n: '04', title: 'Security', text: 'Protect projects and payments with secure workflows and escrow.' },
] as const;

const PROCESS_STEPS = [
  { n: '01', title: 'Create Account', text: 'Sign up as a Freelancer, Client, Agency, or Party.' },
  { n: '02', title: 'Get Verified', text: 'Verify your identity, skills, and professional profile.' },
  { n: '03', title: 'Discover or Post Quests', text: 'Browse opportunities or create a Quest with requirements, budget, and milestones.' },
  { n: '04', title: 'Collaborate & Execute', text: 'Work with your team, manage milestones, communicate, and track progress.' },
  { n: '05', title: 'Secure Milestone Payments', text: 'Funds are protected through escrow and released after milestone approval.' },
  { n: '06', title: 'Earn Trust & Grow', text: 'Complete Quests, earn Trust Points, increase your Rank, and unlock better opportunities.' },
] as const;

const PARTY_MEMBERS = [
  { init: 'AM', role: 'UI/UX Designer' },
  { init: 'RK', role: 'Developer' },
  { init: 'SV', role: 'Product Manager' },
  { init: 'PT', role: 'QA Engineer' },
  { init: 'NK', role: 'Marketing' },
  { init: 'DG', role: 'AI Specialist' },
] as const;

const RANKS = [
  { r: 'F', label: 'Rank F', sub: 'Getting started' },
  { r: 'E', label: 'Rank E', sub: 'Building profile' },
  { r: 'D', label: 'Rank D', sub: 'Trusted member' },
  { r: 'C', label: 'Rank C', sub: 'Established pro' },
  { r: 'B', label: 'Rank B', sub: 'Top performer' },
  { r: 'A', label: 'Rank A', sub: 'Elite talent' },
  { r: 'S', label: 'Rank S', sub: 'Guild legend' },
  { r: 'SS', label: 'Rank SS', sub: 'Mythic master' },
  { r: 'SSS', label: 'Rank SSS', sub: 'Eternal legend' },
] as const;

const TRUST_CARDS = [
  { icon: Focus, title: 'Verified Identity', text: 'Know who you are working with.' },
  { icon: CircleCheck, title: 'Verified Skills', text: 'Build confidence through professional verification.' },
  { icon: Lock, title: 'Secure Escrow', text: 'Protect payments throughout every milestone.' },
  { icon: TrendingUp, title: 'Transparent Reputation', text: 'Make better decisions using real performance history.' },
] as const;

const ESCROW_STEPS = [
  'Client funds Quest',
  'Funds held in escrow',
  'Work begins',
  'Milestone submitted',
  'Client approves',
  'Payment released',
] as const;

const TRADITIONAL_ITEMS = [
  'Endless bidding',
  'Unverified profiles',
  'Solo work',
  'Unclear reputation',
  'Payment uncertainty',
  'Short-term relationships',
] as const;

const TECHGUILD_ITEMS = [
  'Trust-based matching',
  'Verified professionals',
  'Party collaboration',
  'Rank-based reputation',
  'Escrow protection',
  'Long-term professional growth',
] as const;

const FAQS = [
  {
    q: 'What is TechGuild?',
    a: 'TechGuild is a trust-first ecosystem for professional collaboration — discover Quests, build Parties, and grow your Rank with verified identity and escrow protection.',
  },
  {
    q: 'What is a Quest?',
    a: 'A Quest is a structured work opportunity with clear requirements, budget, milestones, and timelines posted by verified clients.',
  },
  {
    q: 'What is a Party?',
    a: 'A Party is a trusted team of professionals with complementary skills who collaborate together on Quests.',
  },
  {
    q: 'How does verification work?',
    a: 'Verify your identity, skills, and professional profile to earn Verified status, Trust Points, and higher Ranks.',
  },
  {
    q: 'How does AI matching work?',
    a: 'TechGuild uses intelligent recommendations to match professionals with relevant Quests and compatible Party members based on skills, experience, and trust.',
  },
] as const;

const MARQUEE_ONE = [
  'SECURE ESCROW',
  'TRUST-BASED RANKING',
  'AI COLLABORATION',
  'TRANSPARENT MILESTONES',
  'REPUTATION SYSTEM',
];

const MARQUEE_TWO = [
  '100% VERIFIED',
  'SECURE ESCROW',
  'TRUST-BASED RANKING',
  'AI COLLABORATION',
  'TRANSPARENT MILESTONES',
];

const MarqueeStrip: React.FC<{ items: string[] }> = ({ items }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    if (contentWidth <= 0) {
      return;
    }
    translateX.setValue(0);
    const anim = Animated.loop(
      Animated.timing(translateX, {
        toValue: -contentWidth,
        duration: 22000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    anim.start();
    return () => {
      anim.stop();
    };
  }, [contentWidth, translateX]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const half = e.nativeEvent.layout.width / 2;
    if (half > 0 && Math.abs(half - contentWidth) > 1) {
      setContentWidth(half);
    }
  };

  return (
    <View style={styles.marqueeWrap}>
      <Animated.View
        onLayout={handleTrackLayout}
        style={[styles.marqueeTrack, { transform: [{ translateX }] }]}
      >
        {[...items, ...items].map((label, idx) => (
          <View key={`${label}-${idx}`} style={styles.marqueeItem}>
            <Text style={styles.marqueeText}>{label}</Text>
            <Text style={styles.marqueeDiamond}>◆</Text>
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [featuresY, setFeaturesY] = useState(0);
  const [ecoSelected, setEcoSelected] = useState<string>('Freelancer');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const scrollToFeatures = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, featuresY - 84), animated: true });
  };

  const navTop = Math.max(insets.top, 12) + 8;

  return (
    <View style={styles.root}>
      {/* Floating translucent header matching website `.tg-nav-float` */}
      <View style={[styles.floatingNav, { top: navTop }]}>
        <BrandLogo size={24} monochrome />
        <View style={styles.navActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign In"
            onPress={() => navigation.navigate('Login')}
            style={styles.navSignIn}
          >
            <Text style={styles.navSignInText}>Sign In</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign Up"
            onPress={() => navigation.navigate('Register')}
            style={styles.navSignUp}
          >
            <Text style={styles.navSignUpText}>Sign Up</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ============ HERO ============ */}
        <View style={[styles.hero, { paddingTop: navTop + 76 }]}>
          <Image source={HERO_BG} style={styles.heroBgImg} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(10,14,30,0.92)', 'rgba(10,14,30,0.72)', 'rgba(10,14,30,0.96)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroGlow} />

          <View style={styles.sectionPad}>
            <Text style={styles.heroEyebrow}>•  THE TRUST-FIRST PROFESSIONAL ECOSYSTEM</Text>
            <Text style={styles.heroTitle}>
              Build trust.{'\n'}
              Find better projects.{'\n'}
              <Text style={styles.heroTitleAccent}>Collaborate{'\n'}without limits.</Text>
            </Text>
            <Text style={styles.heroSub}>
              TechGuild connects verified freelancers, agencies, Parties, and clients through a
              trusted ecosystem where professionals collaborate on meaningful projects, build
              reputation, and unlock better opportunities.
            </Text>

            <View style={styles.heroActions}>
              <Pressable
                accessibilityRole="button"
                onPress={scrollToFeatures}
                style={({ pressed }) => [styles.heroWhiteBtn, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.heroWhiteBtnText}>Explore Features</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('Register')}
                style={({ pressed }) => [styles.heroPrimaryBtn, pressed && { backgroundColor: COLORS.brandBlueDark }]}
              >
                <Text style={styles.heroPrimaryBtnText}>Get Started</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('PublicQuestBoard')}
              style={styles.heroBrowseLink}
            >
              <Compass size={15} color="#9DB8FF" />
              <Text style={styles.heroBrowseLinkText}>Browse public quests</Text>
              <ArrowRight size={14} color="#9DB8FF" />
            </Pressable>

            {/* Hero app dashboard preview matching website `.tg-dash` */}
            <View style={styles.heroPreviewWrap}>
              <View style={styles.dashCard}>
                <View style={styles.dashUrlPill}>
                  <Shield size={12} color={COLORS.brandBlue} />
                  <Text style={styles.dashUrlText}>app.techguild.io</Text>
                </View>

                <View style={styles.dashBody}>
                  <Text style={styles.dashWelcome}>Welcome back,</Text>
                  <Text style={styles.dashUser}>
                    Aarav Mehta · <Text style={styles.dashRank}>Rank D</Text>
                  </Text>

                  <View style={styles.dashStats}>
                    <View style={styles.dashStatBox}>
                      <TrendingUp size={15} color={COLORS.brandBlue} />
                      <Text style={styles.dashStatLabel} numberOfLines={1}>Trust Points</Text>
                      <Text style={styles.dashStatVal}>8,420</Text>
                    </View>
                    <View style={styles.dashStatBox}>
                      <Briefcase size={15} color={COLORS.brandBlue} />
                      <Text style={styles.dashStatLabel} numberOfLines={1}>Active Quests</Text>
                      <Text style={styles.dashStatVal}>5</Text>
                    </View>
                    <View style={styles.dashStatBox}>
                      <Lock size={15} color={COLORS.brandBlue} />
                      <Text style={styles.dashStatLabel} numberOfLines={1}>In Escrow</Text>
                      <Text style={styles.dashStatVal}>₹2.4L</Text>
                    </View>
                  </View>

                  <View style={styles.dashMilestones}>
                    <View style={styles.dashMsHeader}>
                      <Text style={styles.dashMsTitle}>Milestone progress</Text>
                      <Text style={styles.dashMsSub}>Website Redesign</Text>
                    </View>
                    {MILESTONES.map(([label, pct]) => (
                      <View key={label} style={styles.dashBarItem}>
                        <View style={styles.dashBarLabelRow}>
                          <Text style={styles.dashBarLabel}>{label}</Text>
                          <Text style={styles.dashBarPct}>{pct}</Text>
                        </View>
                        <View style={styles.dashBarTrack}>
                          <View style={[styles.dashBarFill, { width: pct }]} />
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* Floating highlight chips laid out cleanly in 2x2 grid for mobile */}
              <View style={styles.heroChipGrid}>
                <View style={styles.heroChip}>
                  <Text style={styles.heroChipLabel}>Verified Client</Text>
                  <View style={styles.heroChipValueRow}>
                    <Text style={styles.heroChipStrong}>Trust Score</Text>
                    <View style={styles.heroGreenPill}>
                      <Text style={styles.heroGreenPillText}>✓ 98</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.heroChip}>
                  <Text style={styles.heroChipLabel}>Quest Budget</Text>
                  <Text style={styles.heroChipBig}>₹ 75,000</Text>
                </View>

                <View style={styles.heroChip}>
                  <View style={styles.heroBluePill}>
                    <Text style={styles.heroBluePillText}>✦ Party</Text>
                  </View>
                  <Text style={[styles.heroChipBig, { color: COLORS.brandBlue, marginTop: 4 }]}>
                    94% Match
                  </Text>
                </View>

                <View style={[styles.heroChip, styles.heroChipRow]}>
                  <View style={styles.flex}>
                    <Text style={styles.heroChipLabel}>Escrow</Text>
                    <Text style={[styles.heroChipStrong, { color: COLORS.success }]}>Protected</Text>
                  </View>
                  <View style={styles.heroRankCircle}>
                    <Text style={styles.heroRankCircleText}>A</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        <MarqueeStrip items={MARQUEE_ONE} />

        {/* ============ ABOUT ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>ABOUT TECHGUILD</Text>
          <Text style={styles.h2}>Where trust meets opportunity</Text>
          <Text style={styles.bodyMuted}>
            TechGuild is a professional collaboration platform that brings together verified
            freelancers, agencies, Parties, and clients in one trusted ecosystem.
          </Text>
          <Text style={[styles.bodyMuted, styles.mtSm]}>
            Instead of competing in crowded marketplaces, professionals collaborate through
            structured projects called <Text style={styles.boldText}>Quests</Text>, supported by
            transparent milestones, secure escrow payments, reputation-based rankings, and
            intelligent recommendations.
          </Text>
          <Text style={[styles.bodyMuted, styles.mtSm]}>
            Our mission is to help professionals build trust, grow their reputation, and unlock
            better opportunities through meaningful collaboration.
          </Text>

          <View style={styles.ecoCard}>
            <View style={styles.ecoGrid}>
              {ECO_TILES.map((tile) => {
                const Icon = tile.icon;
                const active = ecoSelected === tile.label;
                return (
                  <Pressable
                    key={tile.label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setEcoSelected(tile.label)}
                    style={[styles.ecoTile, active && styles.ecoTileActive]}
                  >
                    <View style={[styles.ecoIconBox, active && styles.ecoIconBoxActive]}>
                      <Icon size={20} color={active ? COLORS.white : COLORS.brandBlue} />
                    </View>
                    <Text style={[styles.ecoTileLabel, active && styles.ecoTileLabelActive]}>
                      {tile.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.ecoFoot}>
              <Text style={styles.ecoFootTitle}>Connected ecosystem</Text>
              <View style={styles.ecoFootRight}>
                <View style={styles.miniRankBadge}>
                  <Text style={styles.miniRankBadgeText}>A</Text>
                </View>
                <View style={styles.heroGreenPill}>
                  <Text style={styles.heroGreenPillText}>✓ 97%</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <MarqueeStrip items={MARQUEE_TWO} />

        {/* ============ SERVICES ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>OUR SERVICES</Text>
          <Text style={styles.h2}>We provide best services</Text>
          <Text style={styles.bodyMuted}>
            Everything you need to connect, collaborate, manage projects, and grow your
            professional reputation—all in one platform.
          </Text>

          <View style={styles.svcStack}>
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <LinearGradient
                  key={svc.title}
                  colors={['#0F172A', '#0B1220']}
                  style={styles.svcCard}
                >
                  <View style={styles.svcIconBox}>
                    <Icon size={22} color={COLORS.white} />
                  </View>
                  <Text style={styles.svcTitle}>{svc.title}</Text>
                  <Text style={styles.svcText}>{svc.text}</Text>
                </LinearGradient>
              );
            })}
          </View>
        </View>

        {/* ============ PRINCIPLES ============ */}
        <View style={styles.principlesSection}>
          <Text style={[styles.eyebrow, { color: '#4F7CFF' }]}>OUR PRINCIPLES</Text>
          <Text style={styles.h2}>Four core values.</Text>
          <View style={styles.prinList}>
            {PRINCIPLES.map((p) => (
              <View key={p.n} style={styles.prinRow}>
                <View style={styles.prinHead}>
                  <Text style={styles.prinNum}>{p.n}</Text>
                  <Text style={styles.prinTitle}>{p.title}</Text>
                </View>
                <Text style={styles.prinText}>{p.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ============ HOW IT WORKS ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>HOW IT WORKS</Text>
          <Text style={styles.h2}>Our working process</Text>
          <Text style={styles.bodyMuted}>
            Every great collaboration begins with trust—our process keeps every Quest simple,
            transparent, and secure.
          </Text>

          <View style={styles.stepsGrid}>
            {PROCESS_STEPS.map((s) => (
              <View key={s.n} style={styles.stepCard}>
                <View style={styles.stepNumBadge}>
                  <Text style={styles.stepNumText}>{s.n}</Text>
                </View>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepText}>{s.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ============ PLATFORM FEATURES ============ */}
        <View
          style={styles.section}
          onLayout={(e) => setFeaturesY(e.nativeEvent.layout.y)}
        >
          <Text style={styles.eyebrow}>PLATFORM FEATURES</Text>
          <Text style={styles.h2}>Powerful features for{'\n'}modern collaboration</Text>
          <Text style={styles.bodyMuted}>
            Everything you need to manage professional opportunities and collaborations from one
            platform.
          </Text>

          <View style={styles.featureBlock}>
            <Text style={styles.featureEyebrow}>FEATURE 01</Text>
            <Text style={styles.featureTitle}>Quest Board</Text>
            <Text style={styles.bodyMuted}>
              Discover verified opportunities with transparent budgets, skills, timelines, client
              ranks, and Quest types.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('PublicQuestBoard')}
              style={styles.learnRow}
            >
              <Text style={styles.learnText}>Learn more</Text>
              <ArrowRight size={16} color={COLORS.brandBlue} />
            </Pressable>
            <View style={styles.shotFrame}>
              <Image
                source={QUEST_BOARD_SHOT}
                style={styles.shotImg}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={styles.featureBlock}>
            <Text style={styles.featureEyebrow}>FEATURE 02</Text>
            <Text style={styles.featureTitle}>Task Management Dashboard</Text>
            <Text style={styles.bodyMuted}>
              Track Quests, monitor milestones, manage deadlines, and collaborate seamlessly from
              one centralized workspace.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Login')}
              style={styles.learnRow}
            >
              <Text style={styles.learnText}>Learn more</Text>
              <ArrowRight size={16} color={COLORS.brandBlue} />
            </Pressable>
            <View style={styles.shotFrame}>
              <Image
                source={TASK_MGMT_SHOT}
                style={styles.shotImg}
                resizeMode="cover"
              />
            </View>
          </View>
        </View>

        {/* ============ PARTY COLLABORATION ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>PARTY COLLABORATION</Text>
          <Text style={styles.h2}>Great work is built together</Text>
          <Text style={styles.bodyMuted}>
            Build trusted Parties with professionals who bring complementary skills to every Quest.
          </Text>

          <View style={styles.partyStatsRow}>
            <View style={styles.partyStatBox}>
              <Text style={styles.partyStatVal}>94%</Text>
              <Text style={styles.partyStatLabel}>Party Trust</Text>
            </View>
            <View style={styles.partyStatBox}>
              <Text style={styles.partyStatVal}>28</Text>
              <Text style={styles.partyStatLabel}>Completed</Text>
            </View>
            <View style={styles.partyStatBox}>
              <Text style={styles.partyStatVal}>A</Text>
              <Text style={styles.partyStatLabel}>Rank</Text>
            </View>
          </View>

          <View style={styles.partyCard}>
            <View style={styles.browserBar}>
              <View style={[styles.browserDot, { backgroundColor: '#EF4444' }]} />
              <View style={[styles.browserDot, { backgroundColor: '#F59E0B' }]} />
              <View style={[styles.browserDot, { backgroundColor: '#22C55E' }]} />
              <View style={styles.browserUrl}>
                <Text style={styles.browserUrlText}>✓ techguild.io/party</Text>
              </View>
            </View>

            <View style={styles.partyCardInner}>
              <View style={styles.partyCardHead}>
                <Text style={styles.partyCardTitle}>Verified Party</Text>
                <View style={styles.heroBluePill}>
                  <Text style={styles.heroBluePillText}>✦ 94% Match</Text>
                </View>
              </View>

              <View style={styles.memberGrid}>
                {PARTY_MEMBERS.map((m) => (
                  <View key={m.init} style={styles.memberItem}>
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberInit}>{m.init}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.memberRole} numberOfLines={1}>{m.role}</Text>
                      <Text style={styles.memberVerified}>✓ Verified</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Login')}
            style={styles.sectionPrimaryBtn}
          >
            <Text style={styles.sectionPrimaryBtnText}>Learn more</Text>
          </Pressable>
        </View>

        {/* ============ RANK & REPUTATION ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>RANK & REPUTATION</Text>
          <Text style={styles.h2}>Your reputation is your{'\n'}career</Text>
          <Text style={styles.bodyMuted}>
            Every successful Quest strengthens your professional reputation.
          </Text>

          <View style={styles.rankGrid}>
            {RANKS.map((rk) => (
              <View key={rk.r} style={styles.rankTile}>
                <View style={styles.rankCircle}>
                  <Text style={styles.rankCircleText}>{rk.r}</Text>
                </View>
                <Text style={styles.rankTileLabel}>{rk.label}</Text>
                <Text style={styles.rankTileSub}>{rk.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ============ TRUST & SECURITY ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>TRUST & SECURITY</Text>
          <Text style={styles.h2}>Built on trust. Protected at every step.</Text>

          <View style={styles.trustGrid}>
            {TRUST_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <View key={card.title} style={styles.trustCard}>
                  <View style={styles.trustIconBox}>
                    <Icon size={20} color={COLORS.brandBlue} />
                  </View>
                  <Text style={styles.trustTitle}>{card.title}</Text>
                  <Text style={styles.trustText}>{card.text}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.escrowCard}>
            <Text style={[styles.eyebrow, { textAlign: 'center', color: '#4F7CFF', marginBottom: SPACING.lg }]}>
              ESCROW FLOW
            </Text>
            <View style={styles.escrowGrid}>
              {ESCROW_STEPS.map((step, i) => (
                <View key={step} style={styles.escrowStep}>
                  <View style={styles.escrowNum}>
                    <Text style={styles.escrowNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.escrowStepText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ============ THE DIFFERENCE ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>THE DIFFERENCE</Text>
          <Text style={styles.h2}>Why TechGuild is different</Text>

          <View style={styles.diffOld}>
            <Text style={styles.diffLabelOld}>TRADITIONAL FREELANCING</Text>
            {TRADITIONAL_ITEMS.map((item) => (
              <View key={item} style={styles.diffRow}>
                <Text style={styles.diffCross}>×</Text>
                <Text style={styles.diffTextOld}>{item}</Text>
              </View>
            ))}
          </View>

          <LinearGradient colors={[COLORS.deepNavy, COLORS.brandBlue]} style={styles.diffNew}>
            <Text style={styles.diffLabelNew}>TECHGUILD</Text>
            {TECHGUILD_ITEMS.map((item) => (
              <View key={item} style={styles.diffRow}>
                <Check size={16} color="#9DB8FF" strokeWidth={2.5} />
                <Text style={styles.diffTextNew}>{item}</Text>
              </View>
            ))}
          </LinearGradient>
        </View>

        {/* ============ FAQ ============ */}
        <View style={styles.section}>
          <Text style={styles.eyebrow}>FAQ</Text>
          <Text style={styles.h2}>Questions,{'\n'}answered.</Text>
          <Text style={styles.bodyMuted}>
            Everything you need to know about how TechGuild keeps collaboration trusted and
            transparent.
          </Text>

          <View style={styles.faqList}>
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <View key={item.q} style={styles.faqItem}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open }}
                    onPress={() => setOpenFaq(open ? null : idx)}
                    style={styles.faqBtn}
                  >
                    <Text style={styles.faqQ}>{item.q}</Text>
                    <View style={open ? styles.faqChevOpen : undefined}>
                      <ChevronDown size={18} color={COLORS.slate400} />
                    </View>
                  </Pressable>
                  {open ? <Text style={styles.faqA}>{item.a}</Text> : null}
                </View>
              );
            })}
          </View>
        </View>

        {/* ============ GUILD CARDS ============ */}
        <View style={styles.cardsSection}>
          <View style={styles.cardImageFrame}>
            <Image
              source={GUILD_CARD_FRONT}
              style={styles.cardImage}
              resizeMode="cover"
            />
          </View>
          <View style={styles.cardImageFrame}>
            <Image
              source={GUILD_CARD_BACK}
              style={styles.cardImage}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* ============ FOOTER ============ */}
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + SPACING.xxl }]}>
          <BrandLogo size={26} inverted monochrome />
          <Text style={styles.footerTagline}>
            The trust-first ecosystem for professional collaboration.
          </Text>

          <View style={styles.footerCols}>
            <View style={styles.footerCol}>
              <Text style={styles.footerColHead}>Platform</Text>
              <Pressable onPress={() => navigation.navigate('PublicQuestBoard')}>
                <Text style={styles.footerLink}>Quest Board</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Parties</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Ranks</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerLink}>Escrow</Text>
              </Pressable>
            </View>

            <View style={styles.footerCol}>
              <Text style={styles.footerColHead}>Legal</Text>
              <Pressable onPress={() => navigation.navigate('LegalInfo', { type: 'privacy' })}>
                <Text style={styles.footerLink}>Privacy</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('LegalInfo', { type: 'terms' })}>
                <Text style={styles.footerLink}>Terms</Text>
              </Pressable>
              <Pressable onPress={() => navigation.navigate('LegalInfo', { type: 'security' })}>
                <Text style={styles.footerLink}>Security</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.giantRow}>
            <Image
              source={BRAND_MARK}
              resizeMode="contain"
              style={styles.giantLogo}
            />
            <Text style={styles.giantText} numberOfLines={1} adjustsFontSizeToFit>
              TECHGUILD
            </Text>
          </View>
          <Text style={styles.copyright}>© 2026 TechGuild. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.white },
  flex: { flex: 1 },
  mtSm: { marginTop: SPACING.md },
  boldText: { fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  scrollContent: { backgroundColor: COLORS.white },

  floatingNav: {
    position: 'absolute',
    left: SPACING.mdLg,
    right: SPACING.mdLg,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 16,
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    ...SHADOWS.md,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  navSignIn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  navSignInText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.midnight,
  },
  navSignUp: {
    backgroundColor: COLORS.brandBlue,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  navSignUpText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.white,
  },

  hero: {
    backgroundColor: '#0A0E1E',
    paddingBottom: SPACING.xxxl,
    overflow: 'hidden',
  },
  heroBgImg: {
    ...StyleSheet.absoluteFill,
    opacity: 0.78,
  },
  heroGlow: {
    position: 'absolute',
    left: -80,
    bottom: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(124, 58, 237, 0.28)',
  },
  sectionPad: {
    paddingHorizontal: SPACING.xl,
  },
  heroEyebrow: {
    color: '#4F7CFF',
    fontSize: 11,
    letterSpacing: 1.8,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.mdLg,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.8,
  },
  heroTitleAccent: {
    color: '#5082FC',
  },
  heroSub: {
    color: '#B9C2D4',
    fontSize: FONT_SIZE.base,
    lineHeight: 23,
    marginTop: SPACING.lg,
  },
  heroActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  heroWhiteBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroWhiteBtnText: {
    color: COLORS.midnight,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  heroPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.brandBlue,
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.primaryBtn,
  },
  heroPrimaryBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  heroBrowseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xsMd,
    alignSelf: 'flex-start',
    marginTop: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  heroBrowseLinkText: {
    color: '#9DB8FF',
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },

  heroPreviewWrap: {
    marginTop: SPACING.xxl,
    gap: SPACING.md,
  },
  dashCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.modal,
    overflow: 'hidden',
    paddingBottom: SPACING.md,
    ...SHADOWS.modal,
  },
  dashUrlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#EEF2FF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.mdLg,
    paddingVertical: 5,
    marginTop: SPACING.md,
  },
  dashUrlText: {
    fontSize: FONT_SIZE.caption,
    color: COLORS.slate500,
  },
  dashBody: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  dashWelcome: { fontSize: FONT_SIZE.xs, color: COLORS.slate400 },
  dashUser: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight, marginTop: 2 },
  dashRank: { color: COLORS.brandBlue },
  dashStats: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  dashStatBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#EEF2FF',
    borderRadius: RADIUS.xl,
    padding: SPACING.smMd,
    gap: 4,
    backgroundColor: COLORS.white,
  },
  dashStatLabel: { fontSize: 10, color: COLORS.slate400, fontWeight: FONT_WEIGHT.medium },
  dashStatVal: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  dashMilestones: {
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: '#EEF2FF',
    borderRadius: RADIUS.xxl,
    padding: SPACING.mdLg,
  },
  dashMsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACING.md,
  },
  dashMsTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  dashMsSub: { fontSize: FONT_SIZE.caption, color: COLORS.slate400 },
  dashBarItem: { marginBottom: SPACING.smMd },
  dashBarLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  dashBarLabel: { fontSize: FONT_SIZE.xs, color: COLORS.slate600 },
  dashBarPct: { fontSize: FONT_SIZE.caption, color: COLORS.slate400 },
  dashBarTrack: { height: 7, backgroundColor: '#EEF2FF', borderRadius: RADIUS.pill, overflow: 'hidden' },
  dashBarFill: { height: '100%', backgroundColor: COLORS.brandBlue, borderRadius: RADIUS.pill },

  heroChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.smMd,
  },
  heroChip: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.mdLg,
    paddingVertical: SPACING.md,
    ...SHADOWS.md,
  },
  heroChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  heroChipLabel: { fontSize: FONT_SIZE.caption, color: COLORS.slate400, fontWeight: FONT_WEIGHT.medium },
  heroChipValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  heroChipStrong: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight, marginTop: 2 },
  heroChipBig: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight, marginTop: 2 },
  heroGreenPill: {
    backgroundColor: '#E7F8EE',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  heroGreenPillText: { fontSize: 11, fontWeight: FONT_WEIGHT.bold, color: COLORS.success },
  heroBluePill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.paleBlue,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  heroBluePillText: { fontSize: 11, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  heroRankCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRankCircleText: { color: COLORS.white, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold },

  marqueeWrap: {
    backgroundColor: COLORS.brandBlue,
    paddingVertical: SPACING.md,
    overflow: 'hidden',
    marginTop: SPACING.xl,
  },
  marqueeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marqueeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  marqueeText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.6,
  },
  marqueeDiamond: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 10,
    marginLeft: SPACING.xl,
  },

  section: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxxl,
  },
  principlesSection: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxxl,
    backgroundColor: COLORS.blueWhite,
  },
  eyebrow: {
    fontSize: FONT_SIZE.xs,
    letterSpacing: 2,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.brandBlue,
    marginBottom: SPACING.md,
  },
  h2: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.midnight,
    letterSpacing: -0.5,
    marginBottom: SPACING.md,
  },
  bodyMuted: {
    fontSize: FONT_SIZE.base,
    lineHeight: 23,
    color: '#5B6B82',
  },

  ecoCard: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.blueWhite,
    borderRadius: 22,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  ecoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  ecoTile: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  ecoTileActive: {
    backgroundColor: COLORS.brandBlue,
    borderColor: COLORS.brandBlue,
  },
  ecoIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.smMd,
  },
  ecoIconBoxActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  ecoTileLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.midnight,
  },
  ecoTileLabelActive: {
    color: COLORS.white,
  },
  ecoFoot: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  ecoFootTitle: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  ecoFootRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  miniRankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniRankBadgeText: { color: COLORS.white, fontSize: 11, fontWeight: FONT_WEIGHT.bold },

  svcStack: { gap: SPACING.md, marginTop: SPACING.xl },
  svcCard: {
    borderRadius: RADIUS.modal,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  svcIconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svcTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.white },
  svcText: { fontSize: FONT_SIZE.sm, lineHeight: 21, color: '#B9C2D4' },

  prinList: { marginTop: SPACING.lg, gap: SPACING.lg },
  prinRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: SPACING.lg,
    gap: SPACING.xsMd,
  },
  prinHead: { flexDirection: 'row', alignItems: 'baseline', gap: SPACING.md },
  prinNum: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: '#4F7CFF' },
  prinTitle: { fontSize: 22, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  prinText: { fontSize: FONT_SIZE.sm, lineHeight: 21, color: '#5B6B82' },

  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  stepCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    gap: SPACING.sm,
  },
  stepNumBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: COLORS.white, fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold },
  stepTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  stepText: { fontSize: FONT_SIZE.xs, lineHeight: 18, color: '#5B6B82' },

  featureBlock: {
    marginTop: SPACING.xxl,
    gap: SPACING.sm,
  },
  featureEyebrow: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 1.6,
    color: COLORS.brandBlue,
  },
  featureTitle: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.midnight,
  },
  learnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: SPACING.xs,
  },
  learnText: {
    color: COLORS.brandBlue,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  shotFrame: {
    marginTop: SPACING.sm,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.blueWhite,
    aspectRatio: 16 / 10,
    ...SHADOWS.md,
  },
  shotImg: {
    width: '100%',
    height: '100%',
  },

  partyStatsRow: {
    flexDirection: 'row',
    gap: SPACING.smMd,
    marginTop: SPACING.xl,
  },
  partyStatBox: {
    flex: 1,
    backgroundColor: COLORS.blueWhite,
    borderRadius: RADIUS.xxl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  partyStatVal: { fontSize: 22, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  partyStatLabel: { fontSize: FONT_SIZE.caption, color: '#5B6B82', marginTop: 2 },
  partyCard: {
    marginTop: SPACING.lg,
    borderRadius: RADIUS.modal,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.white,
    ...SHADOWS.md,
  },
  browserBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.smMd,
    backgroundColor: COLORS.slate50,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
  },
  browserDot: { width: 9, height: 9, borderRadius: 5 },
  browserUrl: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    marginLeft: SPACING.xs,
  },
  browserUrlText: { fontSize: 11, color: COLORS.slate500 },
  partyCardInner: { padding: SPACING.lg },
  partyCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  partyCardTitle: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  memberGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.smMd },
  memberItem: {
    width: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.smMd,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.slate50,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  memberAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInit: { color: COLORS.white, fontSize: 11, fontWeight: FONT_WEIGHT.bold },
  memberRole: { fontSize: 11, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  memberVerified: { fontSize: 10, color: COLORS.success, marginTop: 1 },
  sectionPrimaryBtn: {
    marginTop: SPACING.lg,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.brandBlue,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    ...SHADOWS.primaryBtn,
  },
  sectionPrimaryBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },

  rankGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.smMd,
    marginTop: SPACING.xl,
  },
  rankTile: {
    width: '30%',
    flexGrow: 1,
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.xxl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  rankCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  rankCircleText: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  rankTileLabel: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  rankTileSub: { fontSize: 10, color: '#5B6B82', textAlign: 'center', marginTop: 2 },

  trustGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  trustCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    gap: SPACING.sm,
    ...SHADOWS.xs,
  },
  trustIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  trustText: { fontSize: FONT_SIZE.xs, lineHeight: 18, color: '#5B6B82' },
  escrowCard: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.blueWhite,
    borderRadius: RADIUS.modal,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
  },
  escrowGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  escrowStep: { width: '30%', flexGrow: 1, alignItems: 'center', gap: SPACING.xsMd },
  escrowNum: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowNumText: { color: COLORS.white, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold },
  escrowStepText: { fontSize: 11, fontWeight: FONT_WEIGHT.semibold, color: COLORS.midnight, textAlign: 'center' },

  diffOld: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.modal,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: SPACING.smMd,
  },
  diffNew: {
    marginTop: SPACING.md,
    borderRadius: RADIUS.modal,
    padding: SPACING.xl,
    gap: SPACING.smMd,
  },
  diffLabelOld: { fontSize: 11, letterSpacing: 1.8, fontWeight: FONT_WEIGHT.bold, color: COLORS.slate500, marginBottom: 4 },
  diffLabelNew: { fontSize: 11, letterSpacing: 1.8, fontWeight: FONT_WEIGHT.bold, color: '#9DB8FF', marginBottom: 4 },
  diffRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.smMd },
  diffCross: { fontSize: 16, fontWeight: FONT_WEIGHT.bold, color: COLORS.slate400, width: 16, textAlign: 'center' },
  diffTextOld: { fontSize: FONT_SIZE.sm, color: COLORS.slate600 },
  diffTextNew: { fontSize: FONT_SIZE.sm, color: COLORS.white, fontWeight: FONT_WEIGHT.medium },

  faqList: { marginTop: SPACING.lg },
  faqItem: { borderBottomWidth: 1, borderBottomColor: '#E5E9F0' },
  faqBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  faqQ: { flex: 1, fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.midnight },
  faqChevOpen: { transform: [{ rotate: '180deg' }] },
  faqA: { fontSize: FONT_SIZE.sm, lineHeight: 22, color: '#5B6B82', paddingBottom: SPACING.lg },

  cardsSection: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxxl,
    gap: SPACING.lg,
  },
  cardImageFrame: {
    borderRadius: RADIUS.modal,
    overflow: 'hidden',
    aspectRatio: 2006 / 1069,
    backgroundColor: '#0B215E',
    ...SHADOWS.md,
  },
  cardImage: { width: '100%', height: '100%' },

  footer: {
    backgroundColor: '#030304',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl,
    gap: SPACING.lg,
  },
  footerTagline: {
    color: '#8B96AC',
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    maxWidth: 280,
  },
  footerCols: {
    flexDirection: 'row',
    gap: SPACING.xxxl,
    marginTop: SPACING.sm,
  },
  footerCol: { gap: SPACING.md },
  footerColHead: { color: COLORS.white, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold },
  footerLink: { color: '#8B96AC', fontSize: FONT_SIZE.sm },
  giantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.smMd,
    marginTop: SPACING.xl,
  },
  giantLogo: {
    width: 36,
    height: 36,
    tintColor: COLORS.white,
    opacity: 0.25,
  },
  giantText: {
    fontSize: 44,
    fontWeight: FONT_WEIGHT.bold,
    color: 'rgba(255,255,255,0.08)',
    letterSpacing: -1,
  },
  copyright: {
    textAlign: 'center',
    color: '#5B6474',
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.xs,
  },
});
