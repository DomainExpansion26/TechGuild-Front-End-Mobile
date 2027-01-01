import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppCard,
  AppTextInput,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
} from '../../../components';
import { showSnackbar, useAppDispatch } from '../../../store';
import { SPACING } from '../../../theme';

export const RequestJoinPartyScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const [intro, setIntro] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const handleSubmit = () => {
    // Mirrors website RequestJoin.jsx: backend join request submission endpoint is not yet integrated.
    dispatch(
      showSnackbar({
        message: 'Join request submission is not available yet — backend API is not integrated.',
        type: 'warning',
      }),
    );
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Request to Join"
        subtitle={route.params?.partyName}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        <NoticeBanner
          tone="warning"
          title="Backend API Pending"
          message="Party join request submission is not yet integrated on the server. Your draft is validated locally."
        />
        <AppCard>
          <AppTextInput
            label="Introduction"
            placeholder="Share why you'd like to join this party..."
            value={intro}
            onChangeText={setIntro}
            multiline
            maxLength={500}
            required
          />
          <AppTextInput
            label="Portfolio / GitHub URL"
            placeholder="https://..."
            value={portfolioUrl}
            onChangeText={setPortfolioUrl}
            autoCapitalize="none"
          />
          <PrimaryButton title="Submit Request" onPress={handleSubmit} />
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
});
