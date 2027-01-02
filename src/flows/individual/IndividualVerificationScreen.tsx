import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, FileUp, ShieldCheck, CheckCircle2 } from 'lucide-react-native';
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
  IndividualDocType,
  verificationApi,
  VerificationStatusResponse,
} from '../../services/api/modules/verificationApi';
import {
  captureSelfieWithCamera,
  pickDocumentFile,
  validatePickedFile,
} from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage, isValidAccountNumber, isValidIfsc } from '../../utils';

const DOC_TYPES: Array<{ id: IndividualDocType; label: string; uploadKey: 'aadhaar' | 'govt_id' }> = [
  { id: 'AADHAAR', label: 'Aadhaar Card', uploadKey: 'aadhaar' },
  { id: 'PAN', label: 'PAN Card', uploadKey: 'govt_id' },
  { id: 'PASSPORT', label: 'Passport', uploadKey: 'govt_id' },
  { id: 'DRIVING_LICENSE', label: 'Driving License', uploadKey: 'govt_id' },
];

const STEPS = ['ID Info', 'Documents', 'Bank Details', 'Review'];

/**
 * 4-step Individual KYC flow wired to live OpenAPI 3.1.0 endpoints:
 * 1. PUT /v1/verification/individual/info
 * 2. POST /v1/verification/upload (document_type + file)
 * 3. PUT /v1/verification/bank-details
 * 4. POST /v1/verification/submit
 */
export const IndividualVerificationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusData, setStatusData] = useState<VerificationStatusResponse | null>(null);
  const [step, setStep] = useState(0);

  // Step 1
  const [docType, setDocType] = useState<IndividualDocType>('AADHAAR');
  const [idNumber, setIdNumber] = useState('');
  // Step 2
  const [frontFile, setFrontFile] = useState<UploadedFileAsset | null>(null);
  const [selfieFile, setSelfieFile] = useState<UploadedFileAsset | null>(null);
  // Step 3
  const [bankName, setBankName] = useState<string>(INDIAN_BANKS[0]);
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await verificationApi.getStatus();
      setStatusData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to check verification status.'));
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

  const pickDoc = async () => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (!file) return;
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.KYC_ID_MAX_BYTES,
      });
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      setFrontFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick document.'));
    }
  };

  const handleCaptureSelfie = async () => {
    try {
      const file = await captureSelfieWithCamera();
      if (!file) return;
      setError(null);
      setSelfieFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not open camera. Please check camera permission.'));
    }
  };

  const handleContinue = () => {
    setError(null);
    if (step === 0) {
      if (idNumber.trim().length < 5) {
        setError('Please enter your valid ID document number.');
        return;
      }
    } else if (step === 1) {
      if (!frontFile) {
        setError('Please upload your ID document.');
        return;
      }
      if (!selfieFile) {
        setError('Please capture a live selfie.');
        return;
      }
    } else if (step === 2) {
      if (!accountHolderName.trim()) {
        setError('Account holder name is required.');
        return;
      }
      if (!isValidAccountNumber(accountNumber)) {
        setError('Account number must be 9–18 digits.');
        return;
      }
      if (!isValidIfsc(ifscCode)) {
        setError('Enter a valid 11-character IFSC code.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async () => {
    if (!frontFile || !selfieFile) {
      setError('ID document and selfie are required.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const docMeta = DOC_TYPES.find((d) => d.id === docType) || DOC_TYPES[0];
      // Step 1: Individual Info
      await verificationApi.saveIndividualInfo({
        doc_type: docType,
        id_number: idNumber.trim().toUpperCase(),
      });
      // Step 2: Upload KYC Document + Selfie
      await verificationApi.uploadDocument(docMeta.uploadKey, frontFile);
      await verificationApi.uploadDocument('selfie', selfieFile);
      // Step 3: Bank Details
      await verificationApi.saveBankDetails({
        account_holder_name: accountHolderName.trim(),
        account_number: accountNumber.trim(),
        bank_name: bankName.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
      });
      // Step 4: Submit Verification for Review
      await verificationApi.submitVerification();

      dispatch(showSnackbar({ message: 'Verification submitted for review!', type: 'success' }));
      await loadStatus();
    } catch (err) {
      setError(getErrorMessage(err, 'Verification submission failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Identity Verification (KYC)" onBack={() => navigation.goBack()} />
      {loadingStatus ? (
        <LoadingView text="Checking verification status..." />
      ) : (
        <View style={styles.body}>
          {isVerified || isPending ? (
            <AppCard style={styles.statusCard}>
              <ShieldCheck
                size={44}
                color={isVerified ? COLORS.success : COLORS.warningStrong}
              />
              <Text style={styles.statusTitle}>
                {isVerified ? 'Identity Verified' : 'Verification Under Review'}
              </Text>
              <StatusBadge
                label={isVerified ? 'verified' : currentStatus}
                tone={toneForStatus(isVerified ? 'verified' : currentStatus)}
              />
              <Text style={styles.statusDesc}>
                {isVerified
                  ? 'Your identity is verified. Your Guild Card displays the verified badge and you unlocked +40 Trust Points.'
                  : 'Our compliance team is reviewing your documents. Typical review takes 24–48 hours.'}
              </Text>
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
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Select ID Document & Number</Text>
                    {DOC_TYPES.map((d) => {
                      const active = docType === d.id;
                      return (
                        <Pressable
                          key={d.id}
                          onPress={() => setDocType(d.id)}
                          style={[styles.docCard, active && styles.docCardActive]}
                        >
                          <Text style={[styles.docLabel, active && { color: COLORS.brandBlue }]}>{d.label}</Text>
                          {active ? <CheckCircle2 size={18} color={COLORS.brandBlue} /> : null}
                        </Pressable>
                      );
                    })}
                    <AppTextInput
                      label={`${DOC_TYPES.find((d) => d.id === docType)?.label} Number`}
                      placeholder="Enter ID number"
                      value={idNumber}
                      onChangeText={(v) => setIdNumber(v.toUpperCase())}
                      autoCapitalize="characters"
                      required
                    />
                  </View>
                ) : null}

                {step === 1 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Upload Document & Selfie (≤ 10 MB)</Text>
                    <SecondaryButton
                      title={frontFile ? `Document: ${frontFile.name}` : 'Upload ID Document *'}
                      icon={<FileUp size={18} color={COLORS.brandBlue} />}
                      onPress={pickDoc}
                    />
                    <Text style={styles.hint}>Take a clear, well-lit front-facing photo matching your ID.</Text>
                    <PrimaryButton
                      title={selfieFile ? `Selfie: ${selfieFile.name}` : 'Open Camera & Take Selfie *'}
                      icon={<Camera size={18} color={COLORS.white} />}
                      onPress={handleCaptureSelfie}
                    />
                  </View>
                ) : null}

                {step === 2 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Bank Account Details</Text>
                    <View style={styles.chipWrap}>
                      {INDIAN_BANKS.map((b) => (
                        <Chip key={b} label={b} selected={bankName === b} onPress={() => setBankName(b)} />
                      ))}
                    </View>
                    <AppTextInput label="Bank Name" value={bankName} onChangeText={setBankName} required />
                    <AppTextInput label="Account Holder Name" value={accountHolderName} onChangeText={setAccountHolderName} required />
                    <AppTextInput
                      label="Account Number (9–18 digits)"
                      value={accountNumber}
                      onChangeText={(v) => setAccountNumber(v.replace(/\D/g, ''))}
                      keyboardType="number-pad"
                      maxLength={18}
                      required
                    />
                    <AppTextInput
                      label="IFSC Code (11 chars)"
                      value={ifscCode}
                      onChangeText={(v) => setIfscCode(v.toUpperCase())}
                      maxLength={11}
                      autoCapitalize="characters"
                      required
                    />
                  </View>
                ) : null}

                {step === 3 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Review Submission</Text>
                    <Text style={styles.meta}>Document Type: {docType}</Text>
                    <Text style={styles.meta}>ID Number: {idNumber}</Text>
                    <Text style={styles.meta}>Document File: {frontFile?.name || 'Missing'}</Text>
                    <Text style={styles.meta}>Selfie: {selfieFile?.name || 'Missing'}</Text>
                    <Text style={styles.meta}>Bank: {bankName} ({ifscCode})</Text>
                    <Text style={styles.meta}>Account Holder: {accountHolderName}</Text>
                  </View>
                ) : null}
              </AppCard>

              <View style={styles.navRow}>
                {step > 0 ? (
                  <SecondaryButton
                    title="Back"
                    onPress={() => setStep(step - 1)}
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                ) : null}
                {step < 3 ? (
                  <PrimaryButton
                    title="Continue"
                    onPress={handleContinue}
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                ) : (
                  <PrimaryButton
                    title={isRejected ? 'Resubmit KYC' : 'Submit Verification'}
                    onPress={handleSubmit}
                    loading={submitting}
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </>
          )}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  statusCard: { alignItems: 'center', gap: SPACING.sm, padding: SPACING.xl },
  statusTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  statusDesc: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  stack: { gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  hint: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  docCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.mdLg,
  },
  docCardActive: { borderColor: COLORS.brandBlue, backgroundColor: COLORS.iceBlue },
  docLabel: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
