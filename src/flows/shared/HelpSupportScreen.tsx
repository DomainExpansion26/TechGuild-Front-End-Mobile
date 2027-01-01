import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Mail, Phone, ChevronDown, ChevronUp } from 'lucide-react-native';
import { AppCard, NoticeBanner, ScreenContainer, ScreenHeader, SecondaryButton } from '../../components';
import { SUPPORT_CONTACT } from '../../constants/strings';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

const FAQS = [
  {
    q: 'How does TechGuild milestone escrow work?',
    a: 'Clients fund each milestone via Razorpay. Funds are held safely until work is submitted, reviewed, and approved. Server-side verification protects both parties.',
  },
  {
    q: 'What documents are accepted for KYC verification?',
    a: 'Individuals can submit Aadhaar, PAN, Passport, or Driving License with a selfie. Businesses submit GST, Incorporation, PAN, Registration, and a cancelled cheque.',
  },
  {
    q: 'How do Trust Points affect my rank?',
    a: 'Ranks run from F (0 TP) through SSS (20,000 TP). You earn points by verifying your email, completing your profile, passing KYC, and delivering quests successfully.',
  },
  {
    q: 'How do I withdraw earnings?',
    a: 'Verify a payout bank account or UPI ID under Finance → Payment Methods, then submit an idempotent withdrawal request from Withdraw Funds.',
  },
];

export const HelpSupportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Help & Support" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={{ gap: SPACING.md }}>
          <Text style={styles.heading}>Contact Support</Text>
          <SecondaryButton
            title={`Email: ${SUPPORT_CONTACT.EMAIL}`}
            icon={<Mail size={16} color={COLORS.brandBlue} />}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_CONTACT.EMAIL}`).catch(() => undefined)}
          />
          <SecondaryButton
            title={`Call: ${SUPPORT_CONTACT.PHONE}`}
            icon={<Phone size={16} color={COLORS.brandBlue} />}
            onPress={() => Linking.openURL(`tel:${SUPPORT_CONTACT.PHONE}`).catch(() => undefined)}
          />
        </AppCard>

        <NoticeBanner
          tone="info"
          message="In-app support ticket submission is not yet integrated with a backend API. Use email or phone above for live assistance."
        />

        <Text style={styles.heading}>Frequently Asked Questions</Text>
        {FAQS.map((faq, idx) => {
          const open = openIndex === idx;
          return (
            <AppCard key={faq.q} style={{ padding: 0 }}>
              <Pressable
                onPress={() => setOpenIndex(open ? null : idx)}
                style={styles.faqHeader}
              >
                <Text style={styles.faqQ}>{faq.q}</Text>
                {open ? (
                  <ChevronUp size={18} color={COLORS.textSecondary} />
                ) : (
                  <ChevronDown size={18} color={COLORS.textSecondary} />
                )}
              </Pressable>
              {open ? <Text style={styles.faqA}>{faq.a}</Text> : null}
            </AppCard>
          );
        })}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, gap: SPACING.md },
  faqQ: { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  faqA: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg, fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 19 },
});
