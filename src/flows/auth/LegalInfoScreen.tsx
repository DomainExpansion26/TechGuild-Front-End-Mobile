import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { AppCard, ScreenContainer, ScreenHeader } from '../../components';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';

type Props = {
  navigation: { goBack: () => void };
  route?: { params?: { type?: 'terms' | 'privacy' | 'security' } };
};

const CONTENT = {
  terms: {
    title: 'Terms of Service',
    sections: [
      {
        heading: '1. Platform Role',
        body: 'TechGuild connects Freelancers, Clients, and Agencies for quest-based collaboration, milestone tracking, and escrow-backed payments.',
      },
      {
        heading: '2. Accounts & Verification',
        body: 'You must provide accurate information during registration and KYC verification. Credentials must remain confidential.',
      },
      {
        heading: '3. Escrow & Payments',
        body: 'All milestone payments and payouts processed through Razorpay are verified server-side. Release and refund disputes follow platform review.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: '1. Data Collection',
        body: 'We collect account details, profile information, verification documents, communication messages, and transaction records strictly to operate TechGuild.',
      },
      {
        heading: '2. Security',
        body: 'Authentication tokens are stored in the device Keychain/Keystore. Passwords are never saved in plain text on the device.',
      },
      {
        heading: '3. Your Controls',
        body: 'Manage profile visibility, active sessions, notifications, data export, and account deletion anytime from Settings.',
      },
    ],
  },
  security: {
    title: 'Security',
    sections: [
      {
        heading: '1. Two-Factor Authentication',
        body: 'Enable TOTP-based 2FA and store single-use recovery codes securely from Account Security settings.',
      },
      {
        heading: '2. Backend Authorization',
        body: 'All sensitive actions, role checks, escrow releases, and payouts are enforced by the TechGuild backend.',
      },
    ],
  },
};

export const LegalInfoScreen: React.FC<Props> = ({ navigation, route }) => {
  const type = route?.params?.type || 'terms';
  const data = CONTENT[type];

  return (
    <ScreenContainer scroll>
      <ScreenHeader title={data.title} onBack={() => navigation.goBack()} />
      <AppCard style={{ marginTop: SPACING.md }}>
        {data.sections.map((s) => (
          <React.Fragment key={s.heading}>
            <Text style={styles.heading}>{s.heading}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </React.Fragment>
        ))}
      </AppCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  heading: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textHeading,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  body: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textBody,
    lineHeight: 20,
  },
});
