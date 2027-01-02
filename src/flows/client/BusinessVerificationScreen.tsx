import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FileUp, CheckCircle2, ShieldCheck } from 'lucide-react-native';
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
  StatusBadge,
  Stepper,
  toneForStatus,
} from '../../components';
import { APP_CONFIG, INDIAN_BANKS } from '../../constants/strings';
import {
  verificationApi,
  VerificationStatusResponse,
  VerificationUploadDocType,
} from '../../services/api/modules/verificationApi';
import { pickDocumentFile, validatePickedFile } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import {
  getErrorMessage,
  isValidAccountNumber,
  isValidGst,
  isValidIfsc,
  isValidPan,
  isValidUrl,
} from '../../utils';

const STEPS = ['Business', 'Docs', 'Bank', 'Review'];
const DOC_TYPES: Array<{ id: VerificationUploadDocType; label: string }> = [
  { id: 'gst_certificate', label: 'GST Certificate' },
  { id: 'incorporation_certificate', label: 'Incorporation Certificate' },
  { id: 'pan_card', label: 'Company PAN' },
  { id: 'business_registration', label: 'Business Registration' },
];

/**
 * 4-step Business / Agency Verification flow wired to live OpenAPI 3.1.0 endpoints:
 * 1. PUT /v1/verification/business/info
 * 2. POST /v1/verification/upload (document_type + file)
 * 3. PUT /v1/verification/bank-details
 * 4. POST /v1/verification/submit
 */
export const BusinessVerificationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusData, setStatusData] = useState<VerificationStatusResponse | null>(null);
  const [step, setStep] = useState(0);
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [website, setWebsite] = useState('');
  const [country, setCountry] = useState('India');
  const [docs, setDocs] = useState<Partial<Record<VerificationUploadDocType, UploadedFileAsset>>>({});
  const [bankName, setBankName] = useState<string>(INDIAN_BANKS[0]);
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [chequeFile, setChequeFile] = useState<UploadedFileAsset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await verificationApi.getStatus();
      setStatusData(res);
    } catch {
      setStatusData(null);
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const currentStatus = (statusData?.status || statusData?.verification_status || 'not_started').toLowerCase();
  const isVerified = currentStatus === 'verified' || currentStatus === 'approved' || Boolean(statusData?.is_verified);
  const isPending = currentStatus === 'pending' || currentStatus === 'under_review';
  const isRejected = currentStatus === 'rejected';

  const pickDoc = async (key: VerificationUploadDocType) => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (!file) return;
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.KYC_BUSINESS_MAX_BYTES,
      });
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      if (key === 'cancelled_cheque') {
        setChequeFile(file);
      } else {
        setDocs((prev) => ({ ...prev, [key]: file }));
      }
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick file.'));
    }
  };

  const validateStep = (): string | null => {
    if (step === 0) {
      if (!companyName.trim()) {
        return 'Company name is required.';
      }
      if (!isValidGst(gstNumber)) {
        return 'Enter a valid 15-character GSTIN.';
      }
      if (!isValidPan(panNumber)) {
        return 'Enter a valid 10-character PAN.';
      }
      if (website.trim() && !isValidUrl(website)) {
        return 'Website must start with http:// or https://.';
      }
    }
    if (step === 1 && Object.values(docs).filter(Boolean).length === 0) {
      return 'Upload at least one business verification document.';
    }
    if (step === 2) {
      if (!accountHolderName.trim()) {
        return 'Account holder name is required.';
      }
      if (!isValidAccountNumber(accountNumber)) {
        return 'Account number must be 9–18 digits.';
      }
      if (!isValidIfsc(ifscCode)) {
        return 'Enter a valid 11-character IFSC code.';
      }
      if (!chequeFile) {
        return 'Cancelled cheque upload is required.';
      }
    }
    return null;
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      // Step 1: Business Info
      await verificationApi.saveBusinessInfo({
        company_name: companyName.trim(),
        country: country.trim(),
        gst_number: gstNumber.trim().toUpperCase(),
        pan_number: panNumber.trim().toUpperCase(),
        registration_number: registrationNumber.trim() || undefined,
        website: website.trim() || undefined,
      });

      // Step 2: Upload every selected business doc + cancelled cheque
      for (const [docType, file] of Object.entries(docs) as Array<
        [VerificationUploadDocType, UploadedFileAsset | undefined]
      >) {
        if (file) {
          await verificationApi.uploadDocument(docType, file);
        }
      }
      if (chequeFile) {
        await verificationApi.uploadDocument('cancelled_cheque', chequeFile);
      }

      // Step 3: Bank Details
      await verificationApi.saveBankDetails({
        account_holder_name: accountHolderName.trim(),
        account_number: accountNumber.trim(),
        bank_name: bankName.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
      });

      // Step 4: Submit Verification for Review
      await verificationApi.submitVerification();

      setSubmitted(true);
      dispatch(showSnackbar({ message: 'Business verification submitted!', type: 'success' }));
    } catch (err) {
      setError(getErrorMessage(err, 'Submission failed. Please verify your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Business Verification"
        onBack={() => (step > 0 && !submitted ? setStep(step - 1) : navigation.goBack())}
      />
      <View style={styles.body}>
        {loadingStatus ? (
          <LoadingView text="Checking verification status..." />
        ) : submitted || isVerified || isPending ? (
          <AppCard style={{ alignItems: 'center', gap: SPACING.md, padding: SPACING.xl }}>
            {submitted || isVerified ? (
              <CheckCircle2 size={46} color={COLORS.success} />
            ) : (
              <ShieldCheck size={46} color={COLORS.warningStrong} />
            )}
            <Text style={styles.heading}>
              {isVerified ? 'Business Verified' : 'Submitted for Review'}
            </Text>
            <StatusBadge
              label={isVerified ? 'verified' : currentStatus === 'not_started' ? 'pending' : currentStatus}
              tone={toneForStatus(isVerified ? 'verified' : 'pending')}
            />
            <Text style={styles.meta}>
              {isVerified
                ? 'Your organization is verified on TechGuild.'
                : 'Your business documents are under review. Typical turnaround is 24–48 hours.'}
            </Text>
            <PrimaryButton title="Back" onPress={() => navigation.goBack()} />
          </AppCard>
        ) : (
          <>
            {isRejected ? (
              <NoticeBanner
                tone="error"
                title="Previous submission rejected"
                message={statusData?.rejection_reason || 'Please review your documents and resubmit clearly.'}
              />
            ) : null}
            <Stepper steps={STEPS} currentStep={step} />
            {error ? <NoticeBanner tone="error" message={error} /> : null}
            <AppCard>
              {step === 0 ? (
                <>
                  <AppTextInput label="Company Name" value={companyName} onChangeText={setCompanyName} required />
                  <AppTextInput label="GST Number (15 chars)" value={gstNumber} onChangeText={(v) => setGstNumber(v.toUpperCase())} maxLength={15} autoCapitalize="characters" required />
                  <AppTextInput label="PAN Number (10 chars)" value={panNumber} onChangeText={(v) => setPanNumber(v.toUpperCase())} maxLength={10} autoCapitalize="characters" required />
                  <AppTextInput label="Registration Number (Optional)" value={registrationNumber} onChangeText={(v) => setRegistrationNumber(v.toUpperCase())} autoCapitalize="characters" />
                  <AppTextInput label="Website (Optional)" value={website} onChangeText={setWebsite} autoCapitalize="none" />
                  <AppTextInput label="Country" value={country} onChangeText={setCountry} required />
                </>
              ) : null}

              {step === 1 ? (
                <View style={{ gap: SPACING.md }}>
                  <Text style={styles.heading}>Upload Business Documents (≤ 5 MB each)</Text>
                  {DOC_TYPES.map((d) => (
                    <SecondaryButton
                      key={d.id}
                      title={docs[d.id] ? `${d.label}: ${docs[d.id]?.name}` : `Upload ${d.label}`}
                      icon={<FileUp size={16} color={COLORS.brandBlue} />}
                      onPress={() => pickDoc(d.id)}
                    />
                  ))}
                </View>
              ) : null}

              {step === 2 ? (
                <>
                  <Text style={styles.label}>Bank Name</Text>
                  <View style={styles.chipWrap}>
                    {INDIAN_BANKS.map((b) => (
                      <Chip key={b} label={b} selected={bankName === b} onPress={() => setBankName(b)} />
                    ))}
                  </View>
                  <AppTextInput label="Or Enter Bank Name" value={bankName} onChangeText={setBankName} />
                  <AppTextInput label="Account Holder Name" value={accountHolderName} onChangeText={setAccountHolderName} required />
                  <AppTextInput label="Account Number (9–18 digits)" value={accountNumber} onChangeText={(v) => setAccountNumber(v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={18} required />
                  <AppTextInput label="IFSC Code (11 chars)" value={ifscCode} onChangeText={(v) => setIfscCode(v.toUpperCase())} maxLength={11} autoCapitalize="characters" required />
                  <SecondaryButton
                    title={chequeFile ? `Cheque: ${chequeFile.name}` : 'Upload Cancelled Cheque *'}
                    icon={<FileUp size={16} color={COLORS.brandBlue} />}
                    onPress={() => pickDoc('cancelled_cheque')}
                  />
                </>
              ) : null}

              {step === 3 ? (
                <View style={{ gap: SPACING.xsMd }}>
                  <Text style={styles.heading}>Review & Submit</Text>
                  <Text style={styles.meta}>Company: {companyName}</Text>
                  <Text style={styles.meta}>GST: {gstNumber} · PAN: {panNumber}</Text>
                  <Text style={styles.meta}>Docs Uploaded: {Object.values(docs).filter(Boolean).length}</Text>
                  <Text style={styles.meta}>Bank: {bankName} ({ifscCode})</Text>
                  <Text style={styles.meta}>Cheque: {chequeFile?.name || 'Missing'}</Text>
                </View>
              ) : null}
            </AppCard>

            <View style={styles.navRow}>
              {step > 0 ? (
                <SecondaryButton title="Back" onPress={() => setStep(step - 1)} fullWidth={false} style={{ flex: 1 }} />
              ) : null}
              {step < 3 ? (
                <PrimaryButton
                  title="Continue"
                  onPress={() => {
                    const err = validateStep();
                    if (err) {
                      setError(err);
                      return;
                    }
                    setError(null);
                    setStep(step + 1);
                  }}
                  fullWidth={false}
                  style={{ flex: 1 }}
                />
              ) : (
                <PrimaryButton title="Submit Business KYC" onPress={handleSubmit} loading={submitting} fullWidth={false} style={{ flex: 1 }} />
              )}
            </View>
          </>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, marginBottom: SPACING.md },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, textAlign: 'left' },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
