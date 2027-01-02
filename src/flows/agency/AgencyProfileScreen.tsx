import React, { useCallback, useEffect, useState } from 'react';
import { Linking, RefreshControl, Share, StyleSheet, Text, View } from 'react-native';
import { Building2, Edit3, ExternalLink, Globe, MapPin, Share2, Trash2, Upload, Users } from 'lucide-react-native';
import {
  AppCard,
  Chip,
  ConfirmModal,
  EmptyState,
  GuildCard,
  IconButton,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/api/modules/profileApi';
import { pickImageFromLibrary } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { AgencyProfile } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

/**
 * Agency Profile screen aligned to Figma `Agency` section (`1:24504`: "Profile(Agency)").
 * Wired strictly to existing `profileApi` agency endpoints (`/v1/profile`, `/v1/profile/logo`, `/v1/profile/points`, `/v1/profile/export`).
 */
export const AgencyProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [profile, setProfile] = useState<AgencyProfile | null>(null);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDeleteLogo, setConfirmDeleteLogo] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [profRes, ptsRes] = await Promise.allSettled([
      profileApi.getMyProfile(),
      profileApi.getPoints(),
    ]);
    if (profRes.status === 'fulfilled') {
      setProfile(profRes.value.agency);
    }
    if (ptsRes.status === 'fulfilled') {
      setPoints(Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0));
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUploadLogo = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) return;
      await profileApi.uploadLogo(file);
      dispatch(showSnackbar({ message: 'Agency logo updated!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Logo upload failed.'), type: 'error' }));
    }
  };

  const handleDeleteLogo = async () => {
    setDeleting(true);
    try {
      await profileApi.deleteLogo();
      setConfirmDeleteLogo(false);
      dispatch(showSnackbar({ message: 'Agency logo removed.', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not remove logo.'), type: 'error' }));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await profileApi.exportProfile();
      if (res?.download_url) {
        await Share.share({
          title: 'TechGuild Agency Profile Export',
          message: `Agency profile export: ${res.download_url}`,
        });
      } else {
        dispatch(showSnackbar({ message: res?.message || 'Profile export requested.', type: 'info' }));
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Export failed.'), type: 'error' }));
    }
  };

  const displayName = profile?.agency_name || user?.name || 'TechGuild Agency';
  const location = [profile?.city, profile?.country].filter(Boolean).join(', ') || undefined;
  const services = Array.isArray(profile?.services_offered) ? profile!.services_offered! : [];
  const industries = Array.isArray(profile?.industries) ? profile!.industries! : [];

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Agency Profile"
        subtitle="Guild Card & details"
        onBack={() => navigation.goBack()}
        right={
          <>
            <IconButton
              icon={<Share2 size={19} color={COLORS.textHeading} />}
              onPress={handleExport}
              accessibilityLabel="Export agency profile"
            />
            <IconButton
              icon={<Edit3 size={19} color={COLORS.brandBlue} />}
              onPress={() => navigation.navigate('AgencyProfileWizard')}
              accessibilityLabel="Edit agency profile"
            />
          </>
        }
      />

      {loading ? (
        <LoadingView text="Loading agency profile..." />
      ) : !profile?.agency_name ? (
        <View style={styles.body}>
          <EmptyState
            title="Complete your Agency Profile"
            message="Add your agency overview, services, industries, and team size to stand out to clients."
            actionLabel="Start Profile Wizard"
            onAction={() => navigation.navigate('AgencyProfileWizard')}
          />
        </View>
      ) : (
        <View style={styles.body}>
          <GuildCard
            name={displayName}
            headline={profile.team_size ? `Team size: ${profile.team_size}` : 'TechGuild Agency'}
            location={location}
            points={points}
            skills={services}
          />

          <View style={styles.actionRow}>
            <SecondaryButton
              title={profile.logo_url ? 'Change Logo' : 'Upload Logo'}
              icon={<Upload size={15} color={COLORS.brandBlue} />}
              size="sm"
              fullWidth={false}
              style={{ flex: 1 }}
              onPress={handleUploadLogo}
            />
            {profile.logo_url ? (
              <SecondaryButton
                title="Remove"
                icon={<Trash2 size={15} color={COLORS.error} />}
                size="sm"
                fullWidth={false}
                onPress={() => setConfirmDeleteLogo(true)}
              />
            ) : null}
          </View>

          <AppCard style={{ gap: SPACING.sm, borderColor: COLORS.figmaBorderSubtle }}>
            <View style={styles.headRow}>
              <Building2 size={18} color={COLORS.brandBlue} />
              <Text style={styles.heading}>About</Text>
            </View>
            <Text style={styles.bodyText}>{profile.description || 'No description added yet.'}</Text>
            {profile.contact_name ? (
              <View style={styles.metaRow}>
                <Users size={14} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>Contact: {profile.contact_name}</Text>
              </View>
            ) : null}
            {location ? (
              <View style={styles.metaRow}>
                <MapPin size={14} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{location}</Text>
              </View>
            ) : null}
            {profile.website_url ? (
              <View style={styles.metaRow}>
                <Globe size={14} color={COLORS.blue} />
                <Text
                  style={styles.linkText}
                  onPress={() => Linking.openURL(String(profile.website_url)).catch(() => undefined)}
                >
                  {profile.website_url}
                </Text>
                <ExternalLink size={12} color={COLORS.blue} />
              </View>
            ) : null}
          </AppCard>

          <SectionHeader title="Services Offered" style={{ marginTop: SPACING.xs }} />
          {services.length === 0 ? (
            <Text style={styles.metaText}>No services added yet.</Text>
          ) : (
            <View style={styles.chipWrap}>
              {services.map((s) => (
                <Chip key={s} label={s} selected />
              ))}
            </View>
          )}

          <SectionHeader title="Industries" style={{ marginTop: SPACING.xs }} />
          {industries.length === 0 ? (
            <Text style={styles.metaText}>No industries selected yet.</Text>
          ) : (
            <View style={styles.chipWrap}>
              {industries.map((ind) => (
                <Chip key={ind} label={ind} />
              ))}
            </View>
          )}

          <PrimaryButton
            title="Edit Agency Profile"
            onPress={() => navigation.navigate('AgencyProfileWizard')}
          />
          <SecondaryButton
            title="Business Verification (KYC)"
            onPress={() => navigation.navigate('AgencyVerification')}
          />
        </View>
      )}

      <ConfirmModal
        visible={confirmDeleteLogo}
        title="Remove Agency Logo?"
        message="This will remove your agency logo from your public profile and Guild Card."
        confirmLabel="Remove"
        destructive
        loading={deleting}
        onConfirm={handleDeleteLogo}
        onCancel={() => setConfirmDeleteLogo(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  actionRow: { flexDirection: 'row', gap: SPACING.sm },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  heading: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  bodyText: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  metaText: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  linkText: { fontSize: FONT_SIZE.xs, color: COLORS.blue, textDecorationLine: 'underline' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
});
