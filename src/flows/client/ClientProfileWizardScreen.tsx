import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ImagePlus, CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  Stepper,
} from '../../components';
import {
  APP_CONFIG,
  BUDGET_RANGES,
  COUNTRY_DIAL_CODES,
  INDUSTRIES,
  PROJECT_TYPES,
  TEAM_SIZES,
  TIMEZONES,
} from '../../constants/strings';
import { profileApi } from '../../services/api/modules/profileApi';
import { pickImageFromLibrary, validatePickedFile } from '../../services/files/fileService';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage, isValidUrl } from '../../utils';

const STEPS = ['Company', 'Hiring', 'Review'];

export const ClientProfileWizardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(0);
  const [profileExists, setProfileExists] = useState(false);
  const [logoFile, setLogoFile] = useState<UploadedFileAsset | null>(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('IT');
  const [website, setWebsite] = useState('');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [projectTypes, setProjectTypes] = useState('short-term');
  const [budgetRange, setBudgetRange] = useState('1k-5k');
  const [teamSize, setTeamSize] = useState('1-10');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    asyncStorage
      .getJson<Record<string, string>>(APP_CONFIG.STORAGE_KEYS.CLIENT_PROFILE_DRAFT)
      .then((d) => {
        if (!d) {
          return;
        }
        if (d.companyName) setCompanyName(d.companyName);
        if (d.dialCode) setDialCode(d.dialCode);
        if (d.phone) setPhone(d.phone);
        if (d.industry) setIndustry(d.industry);
        if (d.website) setWebsite(d.website);
        if (d.country) setCountry(d.country);
        if (d.city) setCity(d.city);
        if (d.timezone) setTimezone(d.timezone);
        if (d.projectTypes) setProjectTypes(d.projectTypes);
        if (d.budgetRange) setBudgetRange(d.budgetRange);
        if (d.teamSize) setTeamSize(d.teamSize);
      })
      .catch(() => undefined);

    profileApi
      .getMyProfile()
      .then((res) => {
        const c = res.client;
        if (c) {
          setProfileExists(Boolean(c.public_url_slug || c.company_name));
          setCompanyName(c.company_name || '');
          if (c.phone) {
            const matchedDial = COUNTRY_DIAL_CODES.find((item) => c.phone?.startsWith(item.dialCode));
            if (matchedDial) {
              setDialCode(matchedDial.dialCode);
              setPhone(c.phone.slice(matchedDial.dialCode.length).trim());
            } else {
              setPhone(c.phone);
            }
          }
          setIndustry(c.industry || 'IT');
          setWebsite(c.website_url || '');
          setCountry(c.country || 'India');
          setCity(c.city || '');
          setTimezone(c.timezone || 'Asia/Kolkata');
          setLogoUrl(c.logo_url || '');
          if (typeof c.project_types === 'string') {
            setProjectTypes(c.project_types);
          }
          if (c.budget_range) {
            setBudgetRange(c.budget_range);
          }
          if (c.team_size) {
            setTeamSize(c.team_size);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    asyncStorage
      .setJson(APP_CONFIG.STORAGE_KEYS.CLIENT_PROFILE_DRAFT, {
        companyName,
        dialCode,
        phone,
        industry,
        website,
        country,
        city,
        timezone,
        projectTypes,
        budgetRange,
        teamSize,
      })
      .catch(() => undefined);
  }, [companyName, dialCode, phone, industry, website, country, city, timezone, projectTypes, budgetRange, teamSize]);

  const handlePickLogo = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.LOGO_MAX_BYTES,
        allowedMimePrefixes: ['image/'],
      });
      if (err) {
        setError(err);
        return;
      }
      setLogoFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick logo.'));
    }
  };

  const handleNext = () => {
    setError(null);
    if (step === 0) {
      if (!companyName.trim() || !city.trim() || !country.trim()) {
        setError('Company name, country, and city are required.');
        return;
      }
      if (!isValidUrl(website)) {
        setError('Website must be a valid URL starting with http:// or https://.');
        return;
      }
    }
    setStep((s) => Math.min(2, s + 1));
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      let finalLogo = logoUrl;
      if (logoFile) {
        const up = await profileApi.uploadLogo(logoFile);
        finalLogo = up.logo_url || finalLogo;
      }
      const formattedPhone = phone.trim()
        ? phone.trim().startsWith('+')
          ? phone.trim()
          : `${dialCode}${phone.trim()}`
        : undefined;
      await profileApi.saveClientProfile(
        {
          company_name: companyName.trim(),
          phone: formattedPhone,
          logo_url: finalLogo || null,
          industry,
          website_url: website.trim() || null,
          country: country.trim(),
          city: city.trim(),
          timezone,
          project_types: projectTypes,
          budget_range: budgetRange,
          team_size: teamSize,
        },
        profileExists,
      );
      await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CLIENT_PROFILE_DRAFT);
      dispatch(showSnackbar({ message: 'Company profile saved!', type: 'success' }));
      navigation.replace('ClientProfile');
    } catch (e) {
      setError(getErrorMessage(e, 'Could not save company profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Company Profile Wizard"
        onBack={() => (step > 0 ? setStep(step - 1) : navigation.goBack())}
      />
      <View style={styles.body}>
        <Stepper steps={STEPS} currentStep={step} />
        {error ? <NoticeBanner tone="error" message={error} /> : null}

        <AppCard>
          {step === 0 ? (
            <>
              <SecondaryButton
                title={logoFile ? `Logo: ${logoFile.name}` : 'Upload Company Logo'}
                icon={<ImagePlus size={18} color={COLORS.brandBlue} />}
                onPress={handlePickLogo}
                style={{ marginBottom: SPACING.md }}
              />
              <AppTextInput label="Company Name" value={companyName} onChangeText={setCompanyName} required />
              <Text style={styles.label}>Country Dial Code</Text>
              <View style={styles.chipWrap}>
                {COUNTRY_DIAL_CODES.map((c) => (
                  <Chip key={c.code} label={`${c.code} ${c.dialCode}`} selected={dialCode === c.dialCode} onPress={() => setDialCode(c.dialCode)} />
                ))}
              </View>
              <AppTextInput label={`Phone (${dialCode})`} placeholder="9876543210" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              <Text style={styles.label}>Industry</Text>
              <View style={styles.chipWrap}>
                {INDUSTRIES.map((ind) => (
                  <Chip key={ind} label={ind} selected={industry === ind} onPress={() => setIndustry(ind)} />
                ))}
              </View>
              <AppTextInput label="Website" placeholder="https://yourcompany.com" value={website} onChangeText={setWebsite} autoCapitalize="none" />
              <AppTextInput label="Country" value={country} onChangeText={setCountry} required />
              <AppTextInput label="City" value={city} onChangeText={setCity} required />
              <Text style={styles.label}>Timezone</Text>
              <View style={styles.chipWrap}>
                {TIMEZONES.map((tz) => (
                  <Chip key={tz.value} label={tz.value} selected={timezone === tz.value} onPress={() => setTimezone(tz.value)} />
                ))}
              </View>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Text style={styles.label}>Project Types</Text>
              <View style={styles.chipWrap}>
                {PROJECT_TYPES.map((p) => (
                  <Chip key={p.value} label={p.label} selected={projectTypes === p.value} onPress={() => setProjectTypes(p.value)} />
                ))}
              </View>
              <Text style={[styles.label, { marginTop: SPACING.md }]}>Typical Budget Range</Text>
              <View style={styles.chipWrap}>
                {BUDGET_RANGES.map((b) => (
                  <Chip key={b.value} label={b.label} selected={budgetRange === b.value} onPress={() => setBudgetRange(b.value)} />
                ))}
              </View>
              <Text style={[styles.label, { marginTop: SPACING.md }]}>Team Size</Text>
              <View style={styles.chipWrap}>
                {TEAM_SIZES.map((t) => (
                  <Chip key={t.value} label={t.label} selected={teamSize === t.value} onPress={() => setTeamSize(t.value)} />
                ))}
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <View style={{ gap: SPACING.xsMd }}>
              <Text style={styles.reviewTitle}>Review Company Profile</Text>
              <Text style={styles.meta}>Company: {companyName}</Text>
              <Text style={styles.meta}>Industry: {industry}</Text>
              <Text style={styles.meta}>Location: {city}, {country} ({timezone})</Text>
              <Text style={styles.meta}>Project Type: {projectTypes}</Text>
              <Text style={styles.meta}>Budget Range: {budgetRange}</Text>
              <Text style={styles.meta}>Team Size: {teamSize}</Text>
            </View>
          ) : null}
        </AppCard>

        <View style={styles.navRow}>
          {step > 0 ? (
            <SecondaryButton title="Back" onPress={() => setStep(step - 1)} fullWidth={false} style={{ flex: 1 }} />
          ) : null}
          {step < 2 ? (
            <PrimaryButton title="Continue" onPress={handleNext} fullWidth={false} style={{ flex: 1 }} />
          ) : (
            <PrimaryButton
              title="Save Profile"
              icon={<CheckCircle2 size={18} color={COLORS.white} />}
              onPress={handleSubmit}
              loading={submitting}
              fullWidth={false}
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, marginBottom: SPACING.sm },
  reviewTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: 4 },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
