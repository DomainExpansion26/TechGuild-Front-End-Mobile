import type { BillingMethod, CommunicationChannel, GuildHallPost, Milestone, Party, Quest, WalletTransaction } from '../types/models';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { email?: string; message?: string } | undefined;
  Register: undefined;
  AccountType: { email?: string } | undefined;
  EmailVerification: { email?: string; firstName?: string; lastName?: string } | undefined;
  EmailVerified: { token?: string; code?: string; key?: string; verification_token?: string } | undefined;
  ForgotPassword: { email?: string } | undefined;
  ResetPassword: { token?: string; reset_token?: string; t?: string } | undefined;
  TwoFactor: { temporaryToken?: string; email?: string } | undefined;
  OAuthCallback: {
    provider?: 'google' | 'github';
    code?: string;
    state?: string;
    token?: string;
    refresh_token?: string;
    role?: string;
    email?: string;
    name?: string;
    temporary_token?: string;
  } | undefined;
  PublicQuestBoard: undefined;
  LegalInfo: { type: 'terms' | 'privacy' | 'security' };
};

export type SharedRouteParams = {
  Messages: { role?: 'individual' | 'client' } | undefined;
  ChatRoom: { channel: CommunicationChannel; questId?: string };
  GuildHall: undefined;
  HallsDirectory: undefined;
  Notifications: undefined;
  Subscription: undefined;
  SettingsHub: { role?: 'individual' | 'client' | 'agency' | 'admin' } | undefined;
  AccountSecurity: undefined;
  TwoFactorSetup: undefined;
  NotificationsSetting: undefined;
  PrivacySetting: undefined;
  BillingPayments: { scope?: 'individual' | 'client' } | undefined;
  DeactivateAccount: undefined;
  SignOutConfirm: undefined;
  HelpSupport: { role?: 'individual' | 'client' | 'admin' } | undefined;
  LegalInfo: { type: 'terms' | 'privacy' | 'security' };
  TransactionDetail: { transaction: WalletTransaction; kind?: 'customer' | 'seller' };
};

export type IndividualStackParamList = SharedRouteParams & {
  IndividualTabs: undefined;
  IndividualProfile: undefined;
  IndividualProfileWizard: { initialStep?: number } | undefined;
  QuestDetail: { questId: string; quest?: Quest };
  MyApplications: undefined;
  MilestoneDetail: { questId: string; milestone: Milestone; questTitle?: string };
  RankProgression: undefined;
  Reviews: undefined;
  IndividualFinance: { initialTab?: string } | undefined;
  IndividualVerification: undefined;
  PartyFormation: undefined;
  CreateParty: undefined;
  JoinPartyBrowse: { search?: string } | undefined;
  PartyDetail: { partyId: string };
  RequestJoinParty: { partyId: string; partyName?: string };
  AppliedParties: undefined;
  PartyLeadDashboard: { partyId?: string } | undefined;
  PartyMemberDashboard: { partyId?: string } | undefined;
  LeaveParty: { partyId: string; partyName?: string; isLead?: boolean };
  DeleteParty: { partyId: string; partyName?: string };
  LegacyTeams: undefined;
  PostComments: { post: GuildHallPost };
  ManageMethod: { scope: 'individual' | 'client'; method?: BillingMethod };
};

export type ClientStackParamList = SharedRouteParams & {
  ClientTabs: undefined;
  ClientProfile: undefined;
  ClientProfileWizard: { initialStep?: number } | undefined;
  ClientQuestDetail: { questId: string };
  CreateQuestWizard: { questId?: string; duplicate?: Quest; category?: string } | undefined;
  ClientActiveQuests: undefined;
  ClientApplications: { questId?: string } | undefined;
  ClientQuestDashboard: { questId: string; questTitle?: string };
  CompanyReputation: undefined;
  ClientFinance: { initialTab?: string } | undefined;
  VerificationHub: undefined;
  BusinessVerification: undefined;
  IndividualVerification: undefined;
  PostComments: { post: GuildHallPost };
  ManageMethod: { scope: 'individual' | 'client'; method?: BillingMethod };
};

export type AgencyStackParamList = SharedRouteParams & {
  AgencyTabs: undefined;
  AgencyDashboard: undefined;
  AgencyProjects: undefined;
  AgencyClients: undefined;
  AgencyTeam: undefined;
  AgencyPayments: undefined;
  AgencyReports: undefined;
};

export type AdminStackParamList = SharedRouteParams & {
  AdminTabs: undefined;
  AdminDashboard: undefined;
  AdminUsers: undefined;
  AdminAgencies: undefined;
  AdminClients: undefined;
  AdminFreelancers: undefined;
  AdminProjects: undefined;
  AdminEscrowLedger: undefined;
  AdminVerificationQueue: undefined;
  AdminReports: undefined;
  AdminAnalytics: undefined;
  AdminCms: undefined;
};

export type PartyNavigationParams = {
  party?: Party;
};
