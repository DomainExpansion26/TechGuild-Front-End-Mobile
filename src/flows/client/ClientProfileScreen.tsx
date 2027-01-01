import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Edit3, Share2, Trash2, Upload } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  ConfirmModal,
  GuildCard,
  IconButton,
  LoadingView,
  MetricCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { profileApi, projectsApi } from '../../services/api/modules';
import { pickImageFromLibrary } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { ClientProfile } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

export const ClientProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [points, setPoints] = useState(0);
  const [projectsCount, setProjectsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmDeleteLogo, setConfirmDeleteLogo] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editCompany, setEditCompany] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [slugStatus, setSlugStatus] = useState<string | null>(null);
  const [showTrustPoints, setShowTrustPoints] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const [pRes, ptsRes, projRes] = await Promise.allSettled([
      profileApi.getMyProfile(),
      profileApi.getPoints(),
      projectsApi.getMyProjects(),
    ]);
    if (pRes.status === 'fulfilled') {
      const c = pRes.value.client;
      setProfile(c);
      if (c) {
        setEditCompany(c.company_name || '');
        setEditWebsite(c.website_url || '');
        setEditCity(c.city || '');
        setEditSlug(c.public_url_slug || '');
        setShowTrustPoints(c.show_trust_points !== false);
      }
    }
    if (ptsRes.status === 'fulfilled') {
      setPoints(Number(ptsRes.value?.points ?? ptsRes.value?.trust_points ?? 0));
    }
    if (projRes.status === 'fulfilled') {
      const v = projRes.value as { projects?: unknown[]; data?: unknown[] } | unknown[];
      const list = Array.isArray(v) ? v : v?.projects || v?.data || [];
      setProjectsCount(list.length);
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
      if (!file) {
        return;
      }
      await profileApi.uploadLogo(file);
      dispatch(showSnackbar({ message: 'Company logo updated!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Logo upload failed.'), type: 'error' }));
    }
  };

  const handleDeleteLogo = async () => {
    try {
      await profileApi.deleteLogo();
      dispatch(showSnackbar({ message: 'Company logo removed.', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not remove logo.'), type: 'error' }));
    } finally {
      setConfirmDeleteLogo(false);
    }
  };

  const handleCheckSlug = async () => {
    const clean = editSlug.trim().toLowerCase();
    if (!clean) {
      setSlugStatus(null);
      return;
    }
    try {
      const res = await profileApi.checkSlug(clean);
      setSlugStatus(res.available ? '✓ Available' : 'Already taken');
    } catch {
      setSlugStatus('Could not check availability');
    }
  };

  const handleQuickSave = async () => {
    setSaving(true);
    try {
      await profileApi.saveClientProfile(
        {
          company_name: editCompany.trim() || undefined,
          website_url: editWebsite.trim() || null,
          city: editCity.trim() || undefined,
          show_trust_points: showTrustPoints,
        },
        true,
      );
      setEditOpen(false);
      dispatch(showSnackbar({ message: 'Company settings saved!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not save changes.'), type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await profileApi.exportProfile();
      if (res.download_url) {
        await Share.share({
          title: 'TechGuild Company Profile Export',
          message: res.download_url,
          url: res.download_url,
        });
      } else {
        dispatch(showSnackbar({ message: res.message || 'Export generated.', type: 'success' }));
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
        title="Company Profile"
        onBack={() => navigation.goBack()}
        right={
          <SecondaryButton
            title="Edit"
            icon={<Edit3 size={14} color={COLORS.brandBlue} />}
            size="sm"
            fullWidth={false}
            onPress={() => navigation.navigate('ClientProfileWizard')}
          />
        }
      />
      {loading ? (
        <LoadingView text="Loading profile..." />
      ) : (
        <View style={styles.body}>
          <GuildCard
            name={profile?.company_name || user?.name || 'Client Company'}
            headline={profile?.industry || 'Hiring Organization'}
            location={[profile?.city, profile?.country].filter(Boolean).join(', ')}
            points={points}
            verified={Boolean(profile?.is_verified || profile?.identity_verified)}
          />
          <View style={styles.btnRow}>
            <SecondaryButton
              title="Upload Logo"
              icon={<Upload size={16} color={COLORS.brandBlue} />}
              onPress={handleUploadLogo}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            {profile?.logo_url ? (
              <IconButton
                icon={<Trash2 size={18} color={COLORS.error} />}
                onPress={() => setConfirmDeleteLogo(true)}
                accessibilityLabel="Delete logo"
              />
            ) : null}
            <SecondaryButton
              title="Export"
              icon={<Share2 size={16} color={COLORS.brandBlue} />}
              onPress={handleExport}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
          <View style={styles.btnRow}>
            <MetricCard label="Projects Posted" value={projectsCount} />
            <MetricCard label="Trust Points" value={points} onPress={() => navigation.navigate('CompanyReputation')} />
          </View>
          <AppCard style={{ gap: SPACING.xs }}>
            <Text style={styles.heading}>Organization Details</Text>
            <Text style={styles.meta}>Website: {profile?.website_url || '—'}</Text>
            <Text style={styles.meta}>Team Size: {profile?.team_size || '—'}</Text>
            <Text style={styles.meta}>Budget Range: {profile?.budget_range || '—'}</Text>
            <Text style={styles.meta}>Timezone: {profile?.timezone || '—'}</Text>
            <Text style={styles.meta}>
              Public Slug: {profile?.public_url_slug || 'Not set'} · Show TP: {profile?.show_trust_points === false ? 'Hidden' : 'Visible'}
            </Text>
            <SecondaryButton
              title="Quick Edit Settings"
              size="sm"
              onPress={() => setEditOpen(true)}
              style={{ marginTop: SPACING.sm }}
            />
          </AppCard>
          <View style={styles.btnRow}>
            <SecondaryButton
              title="Reputation"
              onPress={() => navigation.navigate('CompanyReputation')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <SecondaryButton
              title="Verification Hub"
              onPress={() => navigation.navigate('VerificationHub')}
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}

      <AppModal visible={editOpen} title="Quick Edit Company" onClose={() => setEditOpen(false)}>
        <AppTextInput label="Company Name" value={editCompany} onChangeText={setEditCompany} />
        <AppTextInput label="Website URL" value={editWebsite} onChangeText={setEditWebsite} autoCapitalize="none" />
        <AppTextInput label="City" value={editCity} onChangeText={setEditCity} />
        <AppTextInput
          label="Check Public Slug Availability"
          value={editSlug}
          onChangeText={setEditSlug}
          autoCapitalize="none"
          helperText={slugStatus || 'Tap check to verify slug availability'}
        />
        <SecondaryButton title="Check Slug" size="sm" onPress={handleCheckSlug} style={{ marginBottom: SPACING.md }} />
        <View style={styles.toggleRow}>
          <Text style={styles.meta}>Show Trust Points on Company Card</Text>
          <Switch
            value={showTrustPoints}
            onValueChange={setShowTrustPoints}
            trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
            thumbColor={COLORS.white}
          />
        </View>
        <PrimaryButton title="Save Changes" onPress={handleQuickSave} loading={saving} style={{ marginTop: SPACING.md }} />
      </AppModal>

      <ConfirmModal
        visible={confirmDeleteLogo}
        title="Remove Company Logo"
        message="Are you sure you want to remove your company logo?"
        confirmLabel="Remove"
        destructive
        onConfirm={handleDeleteLogo}
        onCancel={() => setConfirmDeleteLogo(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  btnRow: { flexDirection: 'row', gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: 4 },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACING.md },
});
