import React, { useCallback, useEffect, useState } from 'react';
import { Linking, RefreshControl, Share, StyleSheet, Text, View } from 'react-native';
import { Edit3, ExternalLink, FileText, Share2, Trash2, Upload } from 'lucide-react-native';
import {
  AppCard,
  Chip,
  ConfirmModal,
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
import { pickDocumentFile, pickImageFromLibrary } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { IndividualProfile } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

export const IndividualProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<IndividualProfile | null>(null);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDeleteType, setConfirmDeleteType] = useState<'avatar' | 'resume' | null>(null);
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
      setProfile(profRes.value.individual);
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

  const handleUploadAvatar = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) {
        return;
      }
      const res = await profileApi.uploadAvatar(file);
      if (res.avatar_url) {
        await updateUser({ avatar_url: res.avatar_url, avatar: res.avatar_url });
      }
      dispatch(showSnackbar({ message: 'Avatar updated!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Avatar upload failed.'), type: 'error' }));
    }
  };

  const handleUploadResume = async () => {
    try {
      const file = await pickDocumentFile({ pdfOnly: true });
      if (!file) {
        return;
      }
      await profileApi.uploadResume(file);
      dispatch(showSnackbar({ message: 'Resume uploaded!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Resume upload failed.'), type: 'error' }));
    }
  };

  const handleDeleteAsset = async () => {
    if (!confirmDeleteType) {
      return;
    }
    setDeleting(true);
    try {
      if (confirmDeleteType === 'avatar') {
        await profileApi.deleteAvatar();
        await updateUser({ avatar_url: null, avatar: null });
        dispatch(showSnackbar({ message: 'Avatar removed.', type: 'success' }));
      } else {
        await profileApi.deleteResume();
        dispatch(showSnackbar({ message: 'Resume removed.', type: 'success' }));
      }
      load(true);
    } catch (err) {
      dispatch(
        showSnackbar({
          message: getErrorMessage(err, `Could not remove ${confirmDeleteType}.`),
          type: 'error',
        }),
      );
    } finally {
      setDeleting(false);
      setConfirmDeleteType(null);
    }
  };

  const handleExportProfile = async () => {
    try {
      const res = await profileApi.exportProfile();
      if (res.download_url) {
        await Share.share({
          title: 'TechGuild Profile Export',
          message: `Download my TechGuild profile export: ${res.download_url}`,
          url: res.download_url,
        });
      } else {
        dispatch(showSnackbar({ message: res.message || 'Profile export generated.', type: 'success' }));
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Export failed.'), type: 'error' }));
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Profile (Guild Card)"
        onBack={() => navigation.goBack()}
        right={
          <SecondaryButton
            title="Edit"
            icon={<Edit3 size={14} color={COLORS.brandBlue} />}
            size="sm"
            fullWidth={false}
            onPress={() => navigation.navigate('IndividualProfileWizard')}
          />
        }
      />

      {loading ? (
        <LoadingView text="Loading profile..." />
      ) : (
        <View style={styles.body}>
          <GuildCard
            name={user?.name || user?.email || 'Freelancer'}
            headline={profile?.headline || 'Freelancer'}
            guildId={profile?.guild_id || (user?.guild_id as string | undefined)}
            location={[profile?.city, profile?.country].filter(Boolean).join(', ')}
            points={points}
            verified={Boolean(profile?.is_verified)}
            skills={profile?.skills || []}
          />

          <View style={styles.btnRow}>
            <SecondaryButton
              title="Update Avatar"
              icon={<Upload size={16} color={COLORS.brandBlue} />}
              onPress={handleUploadAvatar}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            {profile?.avatar_url ? (
              <IconButton
                icon={<Trash2 size={18} color={COLORS.error} />}
                onPress={() => setConfirmDeleteType('avatar')}
                accessibilityLabel="Delete avatar"
              />
            ) : null}
            <SecondaryButton
              title="Export Profile"
              icon={<Share2 size={16} color={COLORS.brandBlue} />}
              onPress={handleExportProfile}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>

          <AppCard>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.bodyText}>{profile?.bio || 'No bio added yet. Complete your profile wizard.'}</Text>
            <Text style={styles.metaText}>
              Experience: {profile?.experience_level || '—'} · Availability: {profile?.availability || '—'}
            </Text>
            <Text style={styles.metaText}>
              Language: {profile?.preferred_language || '—'} · Timezone: {profile?.timezone || '—'}
            </Text>
          </AppCard>

          <AppCard>
            <Text style={styles.cardTitle}>Skills & Tools</Text>
            <View style={styles.chipWrap}>
              {(profile?.skills || []).map((s) => (
                <Chip key={s} label={s} selected />
              ))}
              {(profile?.tools_technologies || []).map((t) => (
                <Chip key={t} label={t} />
              ))}
              {(profile?.skills?.length ?? 0) === 0 && (profile?.tools_technologies?.length ?? 0) === 0 ? (
                <Text style={styles.metaText}>No skills added yet.</Text>
              ) : null}
            </View>
          </AppCard>

          <AppCard>
            <Text style={styles.cardTitle}>Portfolio & Links</Text>
            {(['portfolio_url', 'github_url', 'linkedin_url'] as const).map((field) => {
              const url = profile?.[field];
              if (!url) {
                return null;
              }
              return (
                <SecondaryButton
                  key={field}
                  title={field.replace('_url', '').toUpperCase()}
                  icon={<ExternalLink size={16} color={COLORS.brandBlue} />}
                  onPress={() => Linking.openURL(url).catch(() => undefined)}
                  size="sm"
                  style={{ marginTop: SPACING.sm }}
                />
              );
            })}
            <View style={styles.resumeRow}>
              <FileText size={18} color={COLORS.brandBlue} />
              <Text style={[styles.bodyText, { flex: 1 }]}>
                {profile?.resume_name || (profile?.resume_url ? 'Resume uploaded' : 'No resume uploaded')}
              </Text>
              {profile?.resume_url ? (
                <>
                  <IconButton
                    icon={<ExternalLink size={16} color={COLORS.brandBlue} />}
                    onPress={() => Linking.openURL(String(profile.resume_url)).catch(() => undefined)}
                    accessibilityLabel="Open resume"
                  />
                  <IconButton
                    icon={<Trash2 size={16} color={COLORS.error} />}
                    onPress={() => setConfirmDeleteType('resume')}
                    accessibilityLabel="Delete resume"
                  />
                </>
              ) : null}
              <PrimaryButton
                title={profile?.resume_url ? 'Replace' : 'Upload'}
                size="sm"
                fullWidth={false}
                onPress={handleUploadResume}
              />
            </View>
          </AppCard>

          <SectionHeader title="Quick Links" />
          <View style={styles.btnRow}>
            <SecondaryButton
              title="Rank Ladder"
              onPress={() => navigation.navigate('RankProgression')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <SecondaryButton
              title="Verification"
              onPress={() => navigation.navigate('IndividualVerification')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}
      <ConfirmModal
        visible={Boolean(confirmDeleteType)}
        title={confirmDeleteType === 'avatar' ? 'Remove Avatar' : 'Remove Resume'}
        message={`Are you sure you want to remove your ${confirmDeleteType || 'file'}?`}
        confirmLabel="Remove"
        destructive
        loading={deleting}
        onConfirm={handleDeleteAsset}
        onCancel={() => setConfirmDeleteType(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  btnRow: { flexDirection: 'row', gap: SPACING.md },
  cardTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: SPACING.sm },
  bodyText: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  metaText: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: SPACING.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  resumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.borderSoft,
  },
});
