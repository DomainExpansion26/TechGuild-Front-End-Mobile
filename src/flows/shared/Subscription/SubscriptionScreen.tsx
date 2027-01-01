import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '../../../components';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';

const ADDONS = [
  { id: 'ai-resume-builder', name: 'AI Resume Builder', monthly: 99, yearly: 79 },
  { id: 'ai-task-milestone-maker', name: 'AI Task & Milestone Maker', monthly: 149, yearly: 119 },
  { id: 'auto-apply', name: 'Auto-Apply Assistant', monthly: 199, yearly: 159 },
  { id: 'profile-visibility-boost', name: 'Profile Visibility Boost', monthly: 149, yearly: 119 },
  { id: 'advanced-analytics', name: 'Advanced Analytics', monthly: 199, yearly: 159 },
];

const FAQS = [
  { q: 'Is subscription checkout live?', a: 'No. This screen is a local preview matching the website — no payment is charged.' },
  { q: 'Can I keep using TechGuild on Basic?', a: 'Yes, Basic (₹0/month) includes Quest Board, Party Formation, and escrow payments.' },
];

const COMPARISON = [
  { feature: 'Quest Board & Proposals', basic: '✓', advanced: '✓' },
  { feature: 'Party Formation & Guild Hall', basic: '✓', advanced: '✓' },
  { feature: 'Razorpay Milestone Escrow', basic: '✓', advanced: '✓' },
  { feature: 'Priority Quest Matching', basic: '—', advanced: '✓' },
  { feature: 'Advanced Trust Analytics', basic: '—', advanced: '✓' },
  { feature: 'Lower Platform Fees', basic: '—', advanced: '✓' },
];

export const SubscriptionScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [yearly, setYearly] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addonTotal = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (sum, a) => sum + (yearly ? a.yearly : a.monthly),
    0,
  );

  const notifyPreview = () => {
    dispatch(
      showSnackbar({
        message: 'Live subscription checkout is not integrated yet. No charge was made.',
        type: 'info',
      }),
    );
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Subscription" subtitle="Local preview" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <NoticeBanner
          tone="warning"
          title="Preview Only — No Live Checkout"
          message="Live subscription billing endpoints are not implemented in the backend yet. Plans below reflect pricing preview only."
        />

        <AppCard style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>{yearly ? 'Yearly Billing (Save ~20%)' : 'Monthly Billing'}</Text>
          <Switch
            value={yearly}
            onValueChange={setYearly}
            trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
            thumbColor={COLORS.white}
          />
        </AppCard>

        <AppCard style={{ gap: SPACING.sm }}>
          <View style={styles.planTop}>
            <Text style={styles.planName}>Basic Plan</Text>
            <StatusBadge label="Current" tone="success" />
          </View>
          <Text style={styles.price}>₹0 / mo</Text>
          <Text style={styles.feat}>✓ Quest Board & Proposals</Text>
          <Text style={styles.feat}>✓ Party Formation & Guild Hall</Text>
          <Text style={styles.feat}>✓ Milestone Escrow Payments</Text>
        </AppCard>

        <AppCard style={[styles.advCard, { gap: SPACING.sm }]}>
          <View style={styles.planTop}>
            <Text style={styles.planName}>Advanced Plan</Text>
            <StatusBadge label="Preview" tone="primary" />
          </View>
          <Text style={styles.price}>{yearly ? '₹399 / mo' : '₹499 / mo'}</Text>
          {yearly ? <Text style={styles.meta}>Billed ₹4,788/year</Text> : null}
          {['Priority Quest Matching', 'Lower Platform Fees', 'Advanced Trust Analytics', 'Priority Support'].map((f) => (
            <View key={f} style={styles.featRow}>
              <CheckCircle2 size={15} color={COLORS.brandBlue} />
              <Text style={styles.feat}>{f}</Text>
            </View>
          ))}
          <SecondaryButton title="Preview Upgrade (Not Integrated)" onPress={notifyPreview} />
        </AppCard>

        <SectionHeader title="Feature Comparison" />
        <AppCard style={{ gap: SPACING.xsMd }}>
          <View style={styles.compHeader}>
            <Text style={[styles.addonName, { color: COLORS.textSecondary }]}>Feature</Text>
            <Text style={styles.compCol}>Basic</Text>
            <Text style={styles.compCol}>Adv</Text>
          </View>
          {COMPARISON.map((row) => (
            <View key={row.feature} style={styles.compRow}>
              <Text style={styles.feat}>{row.feature}</Text>
              <Text style={styles.compCol}>{row.basic}</Text>
              <Text style={[styles.compCol, { color: COLORS.brandBlue }]}>{row.advanced}</Text>
            </View>
          ))}
        </AppCard>

        <SectionHeader title="Optional Add-ons (Tap to Preview)" />
        {ADDONS.map((a) => {
          const picked = selectedAddons.includes(a.id);
          return (
            <AppCard
              key={a.id}
              style={[styles.addonRow, picked && styles.advCard]}
              onPress={() => toggleAddon(a.id)}
            >
              <Text style={styles.addonName}>
                {picked ? '✓ ' : ''}
                {a.name}
              </Text>
              <Text style={styles.addonPrice}>₹{yearly ? a.yearly : a.monthly}/mo</Text>
            </AppCard>
          );
        })}
        {selectedAddons.length > 0 ? (
          <AppCard style={styles.addonRow}>
            <Text style={styles.addonName}>
              Estimated Total (Advanced + {selectedAddons.length} add-on{selectedAddons.length > 1 ? 's' : ''})
            </Text>
            <Text style={styles.addonPrice}>₹{(yearly ? 399 : 499) + addonTotal}/mo</Text>
          </AppCard>
        ) : null}

        <SectionHeader title="FAQ" />
        {FAQS.map((f) => (
          <AppCard key={f.q} style={{ gap: 4 }}>
            <Text style={styles.faqQ}>{f.q}</Text>
            <Text style={styles.faqA}>{f.a}</Text>
          </AppCard>
        ))}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  price: { fontSize: FONT_SIZE.title, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  advCard: { borderColor: COLORS.brandBlue, backgroundColor: COLORS.iceBlue },
  featRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  feat: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  addonRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md },
  addonName: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, flex: 1 },
  addonPrice: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  compHeader: { flexDirection: 'row', alignItems: 'center', paddingBottom: SPACING.xs, borderBottomWidth: 1, borderBottomColor: COLORS.borderSoft },
  compRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  compCol: { width: 48, textAlign: 'center', fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  faqQ: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  faqA: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, lineHeight: 18 },
});
