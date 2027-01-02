import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Upload } from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  Stepper,
} from '../../components';
import { INDUSTRIES, SERVICE_CATEGORIES, TEAM_SIZES, TIMEZONES } from '../../constants/strings';
import { profileApi } from '../../services/api/modules/profileApi';
import { pickImageFromLibrary } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage, isValidUrl } from '../../utils';

const STEPS = ['Agency Info', 'Services', 'Review', 'Done'];

/**
 * 4-step Agency Profile Wizard aligned to Figma `Agency` section (`1:24504`:
 * "Agency info", "Services", "Review & Submit", "done").
 * Saves live via `profileApi.saveAgencyProfile(payload, isExisting)`.
 */
export const AgencyProfileWizardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isExisting, setIsExisting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [agencyName, setAgencyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [timezone, setTimezone] = useState<string>(TIMEZONES[0].value);
  const [teamSize, setTeamSize] = useState<string>(TEAM_SIZES[0].value);
  const [services, setServices] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    profileApi
      .getMyProfile()
      .then((res) => {
        if (!active || !res.agency) return;
        const a = res.agency;
        setIsExisting(Boolean(a.id || a.agency_name));
        setAgencyName(a.agency_name || '');
        setContactName(a.contact_name || '');
        setPhone(a.phone || '');
        setWebsiteUrl(a.website_url || '');
        setDescription(a.description || '');
        setCountry(a.country || 'India');
        setCity(a.city || '');
        setTimezone(a.timezone || TIMEZONES[0].value);
        setTeamSize(a.team_size || TEAM_SIZES[0].value);
        setServices(Array.isArray(a.services_offered) ? a.services_offered : []);
        setIndustries(Array.isArray(a.industries) ? a.industries : []);
        setLogoUrl(a.logo_url || null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleUploadLogo = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) return;
      const res = await profileApi.uploadLogo(file);
      if (res?.logo_url) setLogoUrl(res.logo_url);
      dispatch(showSnackbar({ message: 'Logo uploaded!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Logo upload failed.'), type: 'error' }));
    }
  };

  const handleNext = () => {
    setError(null);
    if (step === 0) {
      if (!agencyName.trim()) {
        setError('Agency name is required.');
        return;
      }
      if (websiteUrl.trim() && !isValidUrl(websiteUrl.trim())) {
        setError('Please enter a valid website URL (e.g., https://example.com).');
        return;
      }
      setStep(1);
    } else if (step === 1) {
      if (services.length === 0) {
        setError('Select at least one service your agency offers.');
        return;
      }
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSaving(true);
    try {
      await profileApi.saveAgencyProfile(
        {
          agency_name: agencyName.trim(),
          contact_name: contactName.trim() || null,
          phone: phone.trim() || null,
          website_url: websiteUrl.trim() || null,
          description: description.trim() || null,
          country: country.trim() || null,
          city: city.trim() || null,
          timezone,
          team_size: teamSize,
          services_offered: services,
          industries,
          logo_url: logoUrl,
        },
        isExisting,
      );
      dispatch(showSnackbar({ message: 'Agency profile saved!', type: 'success' }));
      setStep(3);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save agency profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer scroll style={{ backgroundColor: COLORS.figmaBg }}>
      <ScreenHeader
        title="Agency Setup"
        subtitle={STEPS[step]}
        onBack={() => (step > 0 && step < 3 ? setStep(step - 1) : navigation.goBack())}
      />

      {loading ? (
        <LoadingView text="Loading agency profile..." />
      ) : (
        <View style={styles.body}>
          <Stepper steps={STEPS} currentStep={step} />
          {error ? <NoticeBanner tone="error" message={error} /> : null}

          {step === 0 ? (
            <AppCard style={styles.card}>
              <Text style={styles.heading}>Agency Information</Text>
              <AppTextInput label="Agency Name" value={agencyName} onChangeText={setAgencyName} required placeholder="e.g. Infotech Solutions" />
              <AppTextInput label="Primary Contact Name" value={contactName} onChangeText={setContactName} placeholder="Full name" />
              {!isExisting ? (
                <AppTextInput label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 9876543210" />
              ) : null}
              <AppTextInput label="Website URL" value={websiteUrl} onChangeText={setWebsiteUrl} autoCapitalize="none" placeholder="https://youragency.com" />
              <AppTextInput label="Description" value={description} onChangeText={setDescription} multiline placeholder="Tell clients about your team, specialties, and delivery track record..." />
              <View style={styles.row}>
                <AppTextInput label="City" value={city} onChangeText={setCity} containerStyle={{ flex: 1 }} placeholder="Mumbai" />
                <AppTextInput label="Country" value={country} onChangeText={setCountry} containerStyle={{ flex: 1 }} placeholder="India" />
              </View>
              <SecondaryButton
                title={logoUrl ? 'Change Agency Logo' : 'Upload Agency Logo'}
                icon={<Upload size={15} color={COLORS.brandBlue} />}
                size="sm"
                onPress={handleUploadLogo}
              />
              <PrimaryButton title="Continue to Services" onPress={handleNext} />
            </AppCard>
          ) : null}

          {step === 1 ? (
            <AppCard style={styles.card}>
              <Text style={styles.heading}>Services Offered</Text>
              <Text style={styles.sub}>Select every category your agency can deliver.</Text>
              <View style={styles.chipWrap}>
                {SERVICE_CATEGORIES.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    selected={services.includes(s)}
                    onPress={() => toggleItem(services, s, setServices)}
                  />
                ))}
              </View>

              <Text style={[styles.heading, { marginTop: SPACING.sm }]}>Industries</Text>
              <View style={styles.chipWrap}>
                {INDUSTRIES.map((ind) => (
                  <Chip
                    key={ind}
                    label={ind}
                    selected={industries.includes(ind)}
                    onPress={() => toggleItem(industries, ind, setIndustries)}
                  />
                ))}
              </View>

              <Text style={[styles.heading, { marginTop: SPACING.sm }]}>Team Size</Text>
              <View style={styles.chipWrap}>
                {TEAM_SIZES.map((t) => (
                  <Chip
                    key={t.value}
                    label={t.label}
                    selected={teamSize === t.value}
                    onPress={() => setTeamSize(t.value)}
                  />
                ))}
              </View>

              <Text style={[styles.heading, { marginTop: SPACING.sm }]}>Timezone</Text>
              <View style={styles.chipWrap}>
                {TIMEZONES.map((tz) => (
                  <Chip
                    key={tz.value}
                    label={tz.label}
                    selected={timezone === tz.value}
                    onPress={() => setTimezone(tz.value)}
                  />
                ))}
              </View>

              <View style={styles.row}>
                <SecondaryButton title="Back" size="sm" fullWidth={false} style={{ flex: 1 }} onPress={() => setStep(0)} />
                <PrimaryButton title="Review Profile" size="sm" fullWidth={false} style={{ flex: 1 }} onPress={handleNext} />
              </View>
            </AppCard>
          ) : null}

          {step === 2 ? (
            <AppCard style={styles.card}>
              <Text style={styles.heading}>Review & Submit</Text>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Agency Name</Text>
                <Text style={styles.revVal}>{agencyName}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Contact</Text>
                <Text style={styles.revVal}>{contactName || '—'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Location</Text>
                <Text style={styles.revVal}>{[city, country].filter(Boolean).join(', ') || '—'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Team Size</Text>
                <Text style={styles.revVal}>{teamSize}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Services</Text>
                <Text style={styles.revVal}>{services.join(', ') || '—'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.revLabel}>Industries</Text>
                <Text style={styles.revVal}>{industries.join(', ') || '—'}</Text>
              </View>

              <View style={styles.row}>
                <SecondaryButton title="Back" size="sm" fullWidth={false} style={{ flex: 1 }} onPress={() => setStep(1)} />
                <PrimaryButton title="Save & Submit" size="sm" fullWidth={false} style={{ flex: 1 }} loading={saving} onPress={handleSubmit} />
              </View>
            </AppCard>
          ) : null}

          {step === 3 ? (
            <AppCard style={[styles.card, { alignItems: 'center', paddingVertical: SPACING.xxl }]}>
              <View style={styles.doneIcon}>
                <CheckCircle2 size={36} color={COLORS.figmaSuccess} />
              </View>
              <Text style={styles.doneTitle}>Agency Profile Saved!</Text>
              <Text style={styles.doneSub}>
                Next, complete Business Verification (KYC) to earn your verified badge and apply to high-trust quests.
              </Text>
              <PrimaryButton title="Verify Agency (KYC)" onPress={() => navigation.replace('AgencyVerification')} />
              <SecondaryButton title="View Agency Profile" onPress={() => navigation.replace('AgencyProfile')} />
            </AppCard>
          ) : null}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  card: { gap: SPACING.md, borderRadius: 18, borderColor: COLORS.figmaBorderSubtle },
  heading: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  sub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  row: { flexDirection: 'row', gap: SPACING.sm },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.xsMd,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSoft,
  },
  revLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  revVal: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textPrimary, flex: 1, textAlign: 'right' },
  doneIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.greenPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textPrimary },
  doneSub: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});
