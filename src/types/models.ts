import { AccountRole } from '../permissions/roles';

export interface AuthUser {
  id?: string;
  user_id?: string;
  sub?: string;
  email?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  role?: AccountRole | null;
  account_type?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  email_verified?: boolean;
  two_factor_enabled?: boolean;
  is_verified?: boolean;
  guild_id?: string;
  [key: string]: unknown;
}

export interface IndividualProfile {
  id?: string;
  user_id?: string;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  country?: string | null;
  city?: string | null;
  headline?: string | null;
  preferred_language?: string | null;
  timezone?: string | null;
  experience_level?: string | null;
  availability?: string | null;
  skills?: string[];
  tools_technologies?: string[];
  service_categories?: string[];
  portfolio_url?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  resume_url?: string | null;
  resume_name?: string | null;
  public_url_slug?: string | null;
  guild_id?: string | null;
  is_verified?: boolean;
  terms_confirmed?: boolean;
  created_at?: string;
  [key: string]: unknown;
}

export interface ClientProfile {
  id?: string;
  user_id?: string;
  phone?: string | null;
  company_name?: string | null;
  logo_url?: string | null;
  industry?: string | null;
  website_url?: string | null;
  project_types?: string | string[] | null;
  budget_range?: string | null;
  team_size?: string | null;
  country?: string | null;
  city?: string | null;
  timezone?: string | null;
  public_url_slug?: string | null;
  show_trust_points?: boolean;
  is_verified?: boolean;
  identity_verified?: boolean;
  created_at?: string;
  [key: string]: unknown;
}

export interface AgencyProfile {
  id?: string;
  agency_name?: string | null;
  logo_url?: string | null;
  description?: string | null;
  website_url?: string | null;
  services_offered?: string[];
  industries?: string[];
  team_size?: string | null;
  contact_name?: string | null;
  country?: string | null;
  city?: string | null;
  timezone?: string | null;
  phone?: string | null;
  [key: string]: unknown;
}

export interface NormalizedMyProfile {
  account_type: string | null;
  individual: IndividualProfile | null;
  client: ClientProfile | null;
  agency: AgencyProfile | null;
}

export interface PointsResponse {
  points?: number;
  trust_points?: number;
  account_type?: string;
  profile_complete?: boolean;
  rank?: string;
  [key: string]: unknown;
}

export interface Quest {
  id: string;
  quest_id?: string;
  contract_id?: string;
  title: string;
  description?: string;
  category?: string;
  complexity?: string;
  quest_type?: string;
  status?: string;
  budget_minor?: number;
  budget_inr?: number;
  budget?: number;
  min_budget?: number;
  max_budget?: number;
  currency?: string;
  timeline_days?: number;
  duration?: string;
  skills?: string[];
  required_skills?: string[];
  is_saved?: boolean;
  saved?: boolean;
  is_escrow_funded?: boolean;
  client_name?: string;
  freelancer_name?: string;
  applications_count?: number;
  created_at?: string;
  updated_at?: string;
  start_date?: string;
  due_date?: string;
  [key: string]: unknown;
}

export interface QuestApplication {
  id: string;
  quest_id?: string;
  project_id?: string;
  quest_title?: string;
  project_title?: string;
  applicant_name?: string;
  applicant_email?: string;
  applicant_headline?: string;
  applicant_rank?: string;
  cover_letter?: string;
  proposed_budget?: number;
  proposed_rate?: number;
  currency?: string;
  estimated_duration?: string;
  delivery_days?: number;
  status?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface MilestoneTask {
  id: string;
  title: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  [key: string]: unknown;
}

export interface Milestone {
  id: string;
  quest_id?: string;
  contract_id?: string;
  title: string;
  description?: string;
  amount?: number;
  amount_minor?: number;
  currency?: string;
  status?: string;
  start_date?: string;
  due_date?: string;
  due_days?: number;
  tasks?: MilestoneTask[];
  attachments?: Array<{ id?: string; name?: string; url?: string }>;
  is_funded?: boolean;
  payment_status?: string;
  [key: string]: unknown;
}

export interface Party {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  logo_url?: string | null;
  banner_url?: string | null;
  is_hiring?: boolean;
  leader_id?: string;
  member_count?: number;
  rating?: number;
  skills?: Array<{ id?: string; skill_name: string; experience_level?: string }>;
  created_at?: string;
  [key: string]: unknown;
}

export interface PartyMember {
  id: string;
  user_id?: string;
  name?: string;
  display_name?: string;
  email?: string;
  slug?: string;
  role?: string;
  avatar_url?: string;
  headline?: string;
  rank?: string;
  [key: string]: unknown;
}

export interface PartyPortfolioItem {
  id: string;
  title: string;
  description?: string;
  project_url?: string | null;
  github_url?: string | null;
  image_url?: string | null;
}

export interface PartySkillItem {
  id: string;
  skill_name: string;
  experience_level?: string;
}

export interface CommunicationChannel {
  id: string;
  name?: string;
  title?: string;
  type?: 'dm' | 'party' | 'quest';
  recipient_id?: string;
  quest_id?: string;
  muted?: boolean;
  unread_count?: number;
  last_message?: string;
  last_message_at?: string;
  avatar_url?: string;
  [key: string]: unknown;
}

export interface ChatReaction {
  id?: string;
  emoji: string;
  user_id?: string;
  count?: number;
}

export interface ChatMessage {
  id: string;
  channel_id?: string;
  sender_id?: string;
  sender_name?: string;
  content_text?: string;
  content?: string;
  message_type?: string;
  attachment_url?: string;
  file_name?: string;
  pinned?: boolean;
  tombstone?: boolean;
  deleted?: boolean;
  reactions?: ChatReaction[];
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface NotificationItem {
  id: string;
  group: 'today' | 'yesterday' | 'week';
  type: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description: string;
  time: string;
  source?: string;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  created_at?: string;
}

export interface BillingMethod {
  id: string;
  category: 'card' | 'upi' | 'bank';
  badge?: string;
  title: string;
  displayValue: string;
  subtitle?: string;
  bankName?: string;
  primary: boolean;
  isPrimary: boolean;
  is_primary: boolean;
  verified: boolean;
  status?: string;
  raw?: unknown;
}

export interface WalletTransaction {
  id: string;
  title: string;
  type: string;
  amount: number;
  currency: string;
  status?: string;
  reference?: string;
  createdAt?: string;
  raw?: unknown;
}

export interface SessionItem {
  id: string;
  device?: string;
  browser?: string;
  os?: string;
  ip_address?: string;
  location?: string;
  last_active?: string;
  current?: boolean;
  is_current?: boolean;
  [key: string]: unknown;
}

export interface GuildHallPost {
  id: string;
  type?: string;
  title?: string;
  content?: string;
  author_id?: string;
  user_id?: string;
  author_name?: string;
  author_role?: string;
  author_avatar?: string;
  author_verified?: boolean;
  likes_count?: number;
  liked?: boolean;
  is_liked?: boolean;
  comments_count?: number;
  tags?: string[];
  details?: {
    options?: Array<string | { label?: string; text?: string; votes?: number }>;
    [key: string]: unknown;
  };
  poll_results?: Record<string, number>;
  user_vote?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface GuildHallComment {
  id: string;
  post_id?: string;
  author_id?: string;
  user_id?: string;
  author_name?: string;
  content: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface UploadedFileAsset {
  uri: string;
  name: string;
  type: string;
  size?: number;
}
