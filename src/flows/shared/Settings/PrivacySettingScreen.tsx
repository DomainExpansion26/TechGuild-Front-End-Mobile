import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { Download } from 'lucide-react-native';
import {
  AppCard,
  Chip,
  LoadingView,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  ToggleRow,
} from '../../../components';
import { APP_CONFIG } from '../../../constants/strings';
import { useAuth } from '../../../context/AuthContext';
import { profileApi, settingsApi } from '../../../services/api/modules';
import { asyncStorage } from '../../../services/storage';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const PrivacySettingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { role } = useAuth();
  const storageKey = `${APP_CONFIG.STORAGE_KEYS.PRIVACY_PREFIX}${role || 'individual'}`;
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [showOnline, setShowOnline] = useState(true);
  const [shareAnalytics, setShareAnalytics] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      settingsApi.getPrivacySettings(),
      asyncStorage.getJson<{ showOnline?: boolean; shareAnalytics?: boolean }>(storageKey),
    ])
      .then(([apiRes, localRes]) => {
        if (apiRes.status === 'fulfilled' && apiRes.value?.profile_visibility) {
          setVisibility(apiRes.value.profile_visibility);
        }
        if (localRes.status === 'fulfilled' && localRes.value) {
          setShowOnline(Boolean(localRes.value.showOnline ?? true));
          setShareAnalytics(Boolean(localRes.value.shareAnalytics ?? false));
        }
      })
      .finally(() => setLoading(false));
  }, [storageKey]);

  const changeVisibility = async (next: 'public' | 'private') => {
    const prev = visibility;
    setVisibility(next);
    try {
      await settingsApi.updatePrivacySettings({ profile_visibility: next });
      dispatch(showSnackbar({ message: 'Visibility updated.', type: 'success' }));
    } catch (err) {
      setVisibility(prev);
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update visibility.'), type: 'error' }));
    }
  };

  const handleLocalToggle = async (key: 'showOnline' | 'shareAnalytics', val: boolean) => {
    const nextOnline = key === 'showOnline' ? val : showOnline;
    const nextAnalytics = key === 'shareAnalytics' ? val : shareAnalytics;
    setShowOnline(nextOnline);
    setShareAnalytics(nextAnalytics);
    await asyncStorage.setJson(storageKey, {
      showOnline: nextOnline,
      shareAnalytics: nextAnalytics,
    });
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await profileApi.exportProfile();
      if (res.download_url) {
        await Share.share({
          title: 'TechGuild Data Export',
          message: res.download_url,
          url: res.download_url,
        });
      } else {
        dispatch(showSnackbar({ message: res.message || 'Data export ready.', type: 'success' }));
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Export failed.'), type: 'error' }));
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Privacy Settings" onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading privacy settings..." />
      ) : (
        <View style={styles.body}>
          <AppCard style={{ gap: SPACING.md }}>
            <Text style={styles.heading}>Profile Visibility</Text>
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <Chip label="Public" selected={visibility === 'public'} onPress={() => changeVisibility('public')} />
              <Chip label="Private" selected={visibility === 'private'} onPress={() => changeVisibility('private')} />
            </View>
          </AppCard>
          <AppCard>
            <ToggleRow
              label="Show Online Status"
              description="Stored locally on this device."
              value={showOnline}
              onValueChange={(v) => handleLocalToggle('showOnline', v)}
            />
            <ToggleRow
              label="Share Anonymous Analytics"
              description="Helps improve mobile stability (local preference)."
              value={shareAnalytics}
              onValueChange={(v) => handleLocalToggle('shareAnalytics', v)}
            />
          </AppCard>
          <SecondaryButton
            title="Download My Data"
            icon={<Download size={16} color={COLORS.brandBlue} />}
            onPress={handleExportData}
            loading={exporting}
          />
          <AppCard style={{ gap: SPACING.sm }}>
            <Text style={styles.heading}>Legal & Policies</Text>
            <SecondaryButton title="Privacy Policy" size="sm" onPress={() => navigation.navigate('LegalInfo', { type: 'privacy' })} />
            <SecondaryButton title="Terms of Service" size="sm" onPress={() => navigation.navigate('LegalInfo', { type: 'terms' })} />
            <SecondaryButton title="Security Overview" size="sm" onPress={() => navigation.navigate('LegalInfo', { type: 'security' })} />
          </AppCard>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
});
