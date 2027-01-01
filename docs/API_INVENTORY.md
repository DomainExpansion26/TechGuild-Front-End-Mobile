# TechGuild — Verified API Inventory

> Audited directly from `Techguild_FrontEnd/src/services/api/endpoints.js`, all 22 files under `src/services/api/modules/`, `src/flows/shared/GuildHall/*.jsx`, `src/flows/client/pages/Taskmanagement/1_Client_TM.jsx`, and `src/flows/shared/settings/BillingPayments/ChangePaymentMethodModal.jsx`.
> **No invented endpoints.** Every entry below exists in the existing TechGuild website codebase.

## Environment & Base URL Configuration

- **Discrepancy noted**:
  - Website `.env`: `https://api-preprod.techguild.in`
  - Website `vite.config.js` & `apiClient.js` default fallback: `https://api-qa.techguild.in`
- Mobile `.env` defaults to `API_BASE_URL=https://api-qa.techguild.in` (configurable via `react-native-config`).
- **Authentication**: `Authorization: Bearer <access_token>` stored in **Keychain** (`react-native-keychain`). Explicit per-request `Authorization` headers override the stored token (used during Login/OAuth role probing).
- **Token Refresh**: Single-flight queue on HTTP `401` calling `POST /auth/refresh-token` with `{ refresh_token }`. Skips refresh for `LOGIN`, `REFRESH_TOKEN`, `REGISTER`, `TWO_FA.VERIFY_LOGIN`, `TWO_FA.VERIFY_RECOVERY_CODE` (`LOGOUT` is allowed to refresh). On failure, clears Keychain tokens & non-secret session cache and resets navigation to Login.
- **Error Envelope**: Handles `data.errors[]`, FastAPI/Pydantic `data.detail[]`, `data.message`, `data.error`, `data.detail`, RFC 7807 `title`, HTML error pages (text stripped), and HTTP status fallbacks.
- **Idempotency**: Sent as JSON body field `idempotency_key` (NOT HTTP header) on Razorpay funding, release, refund, and withdrawal calls. **Mobile improvement**: preserve a stable key per user action retry (regenerate only after final success/new intent).

---

## 1. Authentication (`/auth/*`) — `authApi`

| Method | Endpoint | Auth | Payload / Query | Response / Notes | Mobile Screens |
|---|---|---|---|---|---|
| POST | `/auth/register` | No | `{ first_name, last_name, email, password }` | Skips 401 refresh | `RegisterScreen` |
| POST | `/auth/login` | No | `{ email, password }` | Returns tokens + user OR `{ requires_2fa, temporary_token }`. Skips 401 refresh | `LoginScreen` |
| POST | `/auth/logout` | Optional | `{ refresh_token }` | Allowed to trigger refresh | `Settings`, `SignOut` |
| POST | `/auth/refresh-token` | No | `{ refresh_token }` | `{ access_token \| token, expires_in }`. Skips 401 refresh | `apiClient` interceptor |
| POST | `/auth/register/account-type` | No | `{ email, password, account_type }` | Defined in `authApi`; unused in web UI | `AccountTypeScreen` (fallback) |
| POST | `/auth/account-type` | Bearer | `{ account_type }` | Header override supported | `AccountTypeScreen` |
| POST | `/auth/change-password` | Bearer | `{ old_password, new_password, confirm_password }` | Alternate to `/v1/settings/account` | `AccountSecurityScreen` |
| POST | `/auth/forgot-password` | No | `{ email }` | Sends reset email | `ForgotPasswordScreen` |
| POST | `/auth/reset-password` | No | Query `?token=` AND body `{ token, new_password }` | Token sent in both per backend docs | `ResetPasswordScreen` |
| POST | `/auth/resend-verification` | No | `{ email }` | Re-sends email verification link | `EmailVerificationScreen` |
| GET | `/auth/verify-email` | No | Query `?token=` | Already-verified treated as success | `EmailVerifiedScreen` |
| DELETE | `/auth/account` | Bearer | — | Preserved helper (distinct from `/v1/settings/account` & `/v1/profile`) | Account deletion fallback |

## 2. Two-Factor Authentication (`/auth/2fa/*`) — `twoFaApi`

| Method | Endpoint | Auth | Payload | Response / Notes | Mobile Screens |
|---|---|---|---|---|---|
| POST | `/auth/2fa/setup` | Bearer | — | `{ qr_code_image, provisioning_uri, secret? }`, 10-min TTL | `TwoFactorSetupScreen` |
| POST | `/auth/2fa/verify-setup` | Bearer | `{ code }` | Enables 2FA, returns `{ recovery_codes }` | `TwoFactorSetupScreen` |
| POST | `/auth/2fa/verify-login` | No | `{ temporary_token, code }` | 6-digit TOTP. Skips 401 refresh | `TwoFactorScreen` |
| POST | `/auth/2fa/verify-recovery-code` | No | `{ temporary_token, code }` | 9-char recovery code. Skips 401 refresh | `TwoFactorScreen` |
| POST | `/auth/2fa/disable` | Bearer | `{ password, code }` | Disables 2FA | `TwoFactorSetupScreen` |
| POST | `/auth/2fa/recovery-codes/regenerate` | Bearer | `{ password }` | Returns fresh `{ recovery_codes }` | `TwoFactorSetupScreen` |

## 3. OAuth (`/oauth/*`) — `oauthApi`

| Method | Endpoint | Auth | Query | Notes | Mobile Screens |
|---|---|---|---|---|---|
| GET | `/oauth/google/login` | No | — | Open in `InAppBrowser` | `LoginScreen`, `RegisterScreen` |
| GET | `/oauth/google/callback` | No | `?code=&state=` | Exchange for tokens or 2FA challenge | `OAuthCallbackScreen` |
| GET | `/oauth/github/login` | No | — | Open in `InAppBrowser` | `LoginScreen`, `RegisterScreen` |
| GET | `/oauth/github/callback` | No | `?code=&state=` | Exchange for tokens or 2FA challenge | `OAuthCallbackScreen` |

## 4. Profile & Public Profile (`/v1/profile*`, `/v1/u/*`) — `profileApi`

Strict allowlists (`additionalProperties: false` in OpenAPI):
- **Individual Create (20 keys)**: `phone`, `date_of_birth`, `gender`, `avatar_url`, `bio`, `country`, `city`, `headline`, `preferred_language`, `timezone`, `experience_level`, `availability`, `skills`, `tools_technologies`, `service_categories`, `portfolio_url`, `github_url`, `linkedin_url`, `resume_url`, `terms_confirmed`. Update omits `phone` (PATCH omits `undefined`).
- **Client Create (11 keys)**: `phone`, `company_name`, `logo_url`, `industry`, `website_url`, `project_types`, `budget_range`, `team_size`, `country`, `city`, `timezone`. Update omits `phone`, adds `show_trust_points`.
- **Agency Create (12 keys)**: `phone`, `agency_name`, `logo_url`, `description`, `website_url`, `services_offered`, `industries`, `team_size`, `contact_name`, `country`, `city`, `timezone`. Update omits `phone` (missing keys become `null`, NOT omitted).

| Method | Endpoint | Auth | Payload / Query / Multipart | Response / Notes | Mobile Screens |
|---|---|---|---|---|---|
| GET | `/v1/profile` | Bearer | — | `{ account_type, individual, client, agency }` (bare or `{ data }`) | Auth probe, Dashboards, Profiles |
| DELETE | `/v1/profile` | Bearer | `{ password }` | Deletes profile | Settings |
| POST / PATCH | `/v1/profile/individual` | Bearer | Individual payload | Create / Update | `IndividualProfileWizardScreen`, `IndividualProfileScreen`, `ProfileSetting` |
| POST / PATCH | `/v1/profile/client` | Bearer | Client payload | Create / Update | `ClientProfileWizardScreen`, `ClientProfileScreen`, `ClientProfileSetting` |
| POST / PATCH | `/v1/profile/agency` | Bearer | Agency payload | Create / Update | `AgencyDashboardScreen` (edit if added) |
| POST | `/v1/profile/avatar` | Bearer | FormData field: `avatar` | `{ message, avatar_url }` | Individual Profile / Settings |
| DELETE | `/v1/profile/avatar` | Bearer | — | Removes avatar | Individual Profile / Settings |
| POST | `/v1/profile/logo` | Bearer | FormData field: `logo` | `{ message, logo_url }` | Client Profile, Create Party |
| DELETE | `/v1/profile/logo` | Bearer | — | Removes logo | Client Profile |
| POST | `/v1/profile/upload-resume` | Bearer | FormData field: `resume` | `{ message, resume_url }` | Individual Profile |
| DELETE | `/v1/profile/resume` | Bearer | — | Note path differs from upload | Individual Profile |
| GET | `/v1/profile/check-slug` | Bearer | `?slug=` | `{ available, alternatives }` | `CreatePartyScreen`, `ClientProfileScreen` |
| GET | `/v1/profile/points` | Bearer | Optional header override | `{ points, account_type, profile_complete }` | Auth probe, Dashboards, Rank |
| POST | `/v1/profile/export` | Bearer | — | `{ message, download_url, expires_in }` | Profiles, Privacy Settings |
| GET | `/v1/u/:slug` | Bearer/Pub | — | Public profile data | `PartyDetailScreen`, `PartyLead`, `PartyMember` |

## 5. Projects (`/v1/projects*`) — `projectsApi`

| Method | Endpoint | Auth | Payload / Query | Mobile Screens |
|---|---|---|---|---|
| GET | `/v1/projects` | Bearer | Query `filters` | Legacy/reference |
| POST | `/v1/projects` | Bearer | Project payload (normalized defaults) | Reference |
| GET | `/v1/projects/my` | Bearer | — | `ClientProfileScreen` |
| GET | `/v1/projects/search` | Bearer | Query `filters` | Reference |
| GET | `/v1/projects/:id` | Bearer | — | Detail |
| PATCH | `/v1/projects/:id` | Bearer | Partial project | Edit |
| DELETE | `/v1/projects/:id` | Bearer | — | Delete |
| POST | `/v1/projects/:id/publish` | Bearer | — | Publish |
| POST | `/v1/projects/:id/close` | Bearer | `{ reason }` | Close (projects only, not `/v1/quests`) |
| POST | `/v1/projects/:id/reopen` | Bearer | `{ reason }` | Reopen (projects only, not `/v1/quests`) |

## 6. Quests (`/v1/quests*`) — `questsApi` & `taskManagementApi`

| Method | Endpoint | Auth | Payload / Query / Multipart | Mobile Screens |
|---|---|---|---|---|
| GET | `/v1/quests` | Pub/Bearer | Cursor pagination + sort (`newest`, `budget_desc`, `budget_asc`, `emergency_first`) + filters (`max_budget`, `skills`, `timeline_bucket`, `quest_type`) | `PublicQuestBoardScreen`, `IndividualQuestBoardScreen` |
| POST | `/v1/quests` | Bearer | Quest draft (`title`, `description`, `category`, `complexity`, `skills`, `budget_minor` in paise, `timeline_days`, `quest_type`) | `CreateQuestWizardScreen` |
| GET | `/v1/quests/board/summary` | Bearer | — | `IndividualDashboardScreen`, `IndividualQuestBoardScreen` |
| GET | `/v1/quests/my-work` | Bearer | Query `params` | `IndividualTasksScreen`, `MessagesScreen` |
| GET | `/v1/quests/saved` | Bearer | Query `params` | `IndividualQuestBoardScreen` |
| GET | `/v1/quests/:id` | Pub/Bearer | — | `QuestDetailScreen`, `ClientQuestDetailScreen` |
| PATCH | `/v1/quests/:id` | Bearer | Update draft | `CreateQuestWizardScreen` |
| POST | `/v1/quests/:id/publish` | Bearer | `{}` | `CreateQuestWizardScreen` |
| POST | `/v1/quests/:id/reject` | Bearer | `{ reason }` | `ClientQuestDetailScreen` (Cancel) |
| POST | `/v1/quests/:id/save` | Bearer | Toggle bookmark | `IndividualQuestBoardScreen`, `QuestDetailScreen` |
| POST | `/v1/quests/:id/apply` | Bearer | `{ cover_letter, proposed_budget, currency, estimated_duration }` | `ApplyQuestModal` |
| GET | `/v1/quests/:id/applications` | Bearer | Query `params` | `ClientApplicationsScreen` |
| POST | `/v1/quests/:id/applications/:appId/accept` | Bearer | No body (live contract) | `ClientApplicationsScreen` |
| POST | `/v1/quests/:id/applications/:appId/reject` | Bearer | `{ reason }` | `ClientApplicationsScreen` |
| POST | `/v1/quests/:id/applications/:appId/withdraw` | Bearer | No body | `MyApplicationsScreen` |
| GET / POST | `/v1/quests/:q/milestones` | Bearer | Create: `{ title, description, amount, start_date, due_date, tasks[] }` | `IndividualTasksScreen`, `ClientTasksScreen` |
| POST | `/v1/quests/:q/milestones/submit-roadmap` | Bearer | Body `{}` | `IndividualTasksScreen` |
| POST | `/v1/quests/:q/milestones/approve-roadmap` | Bearer | Body `{}` | `ClientTasksScreen` |
| GET / PATCH / DELETE | `/v1/quests/:q/milestones/:m` | Bearer | Update accepts `tasks`, `delete_task_ids`, dates, amount | `IndividualTasksScreen`, `MilestoneDetailScreen` |
| POST | `/v1/quests/:q/milestones/:m/attachments` | Bearer | FormData field: `file` (PDF/image ≤2 MiB) | `MilestoneDetailScreen` |
| POST | `/v1/quests/:q/milestones/:m/send-for-review` | Bearer | `{ note }` | `MilestoneDetailScreen` |
| POST | `/v1/quests/:q/milestones/:m/resubmit` | Bearer | `{ note }` | `MilestoneDetailScreen` |
| GET | `/v1/quests/:q/milestones/:m/revisions` | Bearer | — | `MilestoneDetailScreen`, `ClientTasksScreen` |
| POST | `/v1/quests/:q/milestones/:m/approve` | Bearer | `{ feedback }` | `ClientTasksScreen` |
| POST | `/v1/quests/:q/milestones/:m/cancel-approval` | Bearer | `{}` (used in `1_Client_TM.jsx`) | `ClientTasksScreen` |
| POST | `/v1/quests/:q/milestones/:m/request-revision` | Bearer | `{ note, attachment_url? }` | `ClientTasksScreen` |
| POST | `/v1/quests/:q/milestones/:m/submit-for-release` | Bearer | `{}` | `MilestoneDetailScreen` |
| POST | `/v1/quests/:q/milestones/:m/fund` | Bearer | `{ idempotency_key, payment_method_id? }` -> `{ client_key_id, provider_order_id, client_charged_minor }` | `ClientFinanceScreen` |
| POST | `/v1/quests/:q/milestones/:m/fund/confirm` | Bearer | `{ razorpay_payment_id, razorpay_order_id, razorpay_signature }` | `ClientFinanceScreen` |
| GET | `/v1/quests/:q/milestones/:m/payment` | Bearer | — | `ClientFinanceScreen`, `AdminEscrowLedgerScreen` |
| POST | `/v1/quests/:q/milestones/:m/release` | Bearer | `{ idempotency_key, note? }` | `ClientFinanceScreen`, `AdminEscrowLedgerScreen` |
| POST | `/v1/quests/:q/milestones/:m/refund` | Bearer | `{ reason, idempotency_key }` | `ClientFinanceScreen`, `AdminEscrowLedgerScreen` |
| GET | `/v1/quests/:q/milestones/:m/refund` | Bearer | — | `ClientFinanceScreen` |

## 7. Client Task Management (`/v1/client/task-management/*`) — `taskManagementApi`

| Method | Endpoint | Auth | Payload / Query | Mobile Screens |
|---|---|---|---|---|
| GET | `/v1/client/task-management/metrics` | Bearer | Query `params` | `ClientDashboardScreen`, `ClientTasksScreen` |
| GET | `/v1/client/task-management/quests/active` | Bearer | — | `ClientDashboardScreen`, `ClientQuestBoardScreen`, `ClientActiveQuestsScreen`, `ClientTasksScreen`, `ClientApplicationsScreen` |
| GET | `/v1/client/task-management/quests/:q/activities` | Bearer | `?days=&limit=` | `ClientQuestDetailScreen`, `ClientTasksScreen` |
| POST | `/v1/client/task-management/quests/:q/approve` | Bearer | Body | `ClientTasksScreen` |
| POST | `/v1/client/task-management/quests/:q/cancel-approval` | Bearer | Body | `ClientTasksScreen` |
| GET | `/v1/client/task-management/quests/:q/dashboard` | Bearer | — | `ClientQuestDashboardScreen` |
| GET / POST | `/v1/client/task-management/quests/:q/milestones` | Bearer | Create payload | `ClientActiveQuestsScreen`, `ClientTasksScreen` |
| DELETE | `/v1/client/task-management/milestones/:m` | Bearer | — | `ClientTasksScreen` |
| POST | `/v1/client/task-management/milestones/:m/approve` | Bearer | `{}` | `ClientTasksScreen` |
| POST | `/v1/client/task-management/milestones/:m/cancel-approval` | Bearer | Body | `ClientTasksScreen` |
| GET / POST | `/v1/client/task-management/milestones/:m/tasks` | Bearer | Task payload | `ClientTasksScreen` |
| PATCH | `/v1/client/task-management/tasks/:t/status` | Bearer | `{ status }` | `ClientTasksScreen` |

## 8. Applications (`/v1/applications/*`, `/v1/projects/:id/apply*`) — `applicationsApi`

| Method | Endpoint | Auth | Payload | Mobile Screens |
|---|---|---|---|---|
| GET | `/v1/applications/my` | Bearer | — | `MyApplicationsScreen` |
| POST | `/v1/projects/:id/apply` | Bearer | `{ cover_letter, proposed_budget, currency, estimated_duration }` | Project apply |
| GET | `/v1/projects/:id/applications` | Bearer | — | Client applications |
| DELETE | `/v1/applications/:id` | Bearer | — | `MyApplicationsScreen` |
| POST | `/v1/applications/:id/accept` | Bearer | `{ message }` | Client applications |
| POST | `/v1/applications/:id/shortlist` | Bearer | `{ message }` | Client applications (project-backed) |
| POST | `/v1/applications/:id/reject` | Bearer | `{ reason }` | Client applications |

## 9. Contracts (`/contracts/*`) & Legacy Milestones (`/milestones/*`)

No `/v1` prefix.
- `POST /contracts`, `GET /contracts/client`, `GET /contracts/freelancer`, `GET /contracts/:id`, `PUT /contracts/:id/sign` (`{ signature }`), `PUT /contracts/:id/complete` (`{ completion_note }`), `PUT /contracts/:id/cancel` (`{ reason }`).
- `POST /milestones`, `GET /milestones/contract/:contractId`, `GET/PUT/DELETE /milestones/:id`, `POST /milestones/:id/submit` (`{ deliverable_url, notes }`), `POST .../approve` (`{ note }`), `POST .../reject` (`{ reason }`), `POST .../pay` (`{ payment_reference }`).

## 10. Submissions (`/v1/submissions*`) — `submissionsApi`

| Method | Endpoint | Payload | Mobile Screens |
|---|---|---|---|
| POST | `/v1/submissions` | `{ attachment_url, message, milestone_id, submission_url }` (note: web `ActiveQuests.jsx` sends `notes` & `deliverable_url` — verify/send compat fields carefully!) | `MilestoneDetailScreen` |
| GET | `/v1/submissions/milestone/:milestoneId` | — | `MilestoneDetailScreen` |
| GET / PUT / DELETE | `/v1/submissions/:id` | `{ attachment_url, message, submission_url }` | `MilestoneDetailScreen` |
| POST | `/v1/submissions/:id/approve` | `{ message }` | Client review |
| POST | `/v1/submissions/:id/reject` | `{ reason }` | Client review |

## 11. Settings & Locations (`/v1/settings/*`, `/v1/locations/*`) — `settingsApi`

| Method | Endpoint | Auth | Payload / Query | Mobile Screens |
|---|---|---|---|---|
| GET | `/v1/settings/account` | Bearer | — | `AccountSecurityScreen` |
| PATCH | `/v1/settings/account` | Bearer | `{ password, new_password, confirm_password }` (`validateStatus < 500`) | `AccountSecurityScreen` |
| POST | `/v1/settings/account/deactivate` | Bearer | `{ password, confirmation: true }` (`validateStatus < 500`) | `DeactivateAccountScreen` |
| DELETE | `/v1/settings/account` | Bearer | `{ password }` (`validateStatus < 500`) | `DeactivateAccountScreen` |
| GET | `/v1/settings/billing` | Bearer | — | `BillingPaymentsScreen`, Finance |
| GET / PATCH | `/v1/settings/privacy` | Bearer | `{ profile_visibility: "public" \| "private" }` | `PrivacySettingScreen` |
| GET | `/v1/settings/sessions` | Bearer | — | `AccountSecurityScreen` |
| DELETE | `/v1/settings/sessions/others` | Bearer | — | `AccountSecurityScreen` |
| DELETE | `/v1/settings/sessions/:id` | Bearer | — | `AccountSecurityScreen` |
| GET | `/v1/locations/countries` | Bearer/Pub | — | Profile wizards |
| GET | `/v1/locations/cities` | Bearer/Pub | `?country=&q=&limit=10` | Profile wizards |

## 12. Billing Payment Methods, Payout Methods & Wallet — `paymentMethodApi`, `payoutMethodApi`, `razorpayPaymentsApi`

**Payload Divergence (CRITICAL — do NOT conflate!)**:
- **Client Payment Methods** (`/v1/settings/billing/payment-methods`): includes `provider_method_id`, NO `purpose`, UPI uses `vpa_masked`, bank uses `type: "netbanking"`.
- **Freelancer Payout Methods** (`/v1/settings/billing/payout-methods`): NO `provider_method_id`, includes `purpose: "payout"`, UPI uses `vpa`, bank uses `type: "bank"`, `account_holder`, `account_number`, `bank_name`, `ifsc`.
- **External IFSC Lookup** (used in `ChangePaymentMethodModal.jsx`): `GET https://ifsc.razorpay.com/{IFSC}` (public Razorpay directory).

| Method | Endpoint | Auth | Payload / Query | Mobile Screens |
|---|---|---|---|---|
| GET / POST | `/v1/settings/billing/payment-methods` | Bearer | Client payment method payload | `ClientFinanceScreen`, `BillingPaymentsScreen` |
| DELETE | `/v1/settings/billing/payment-methods/:id` | Bearer | — | Same |
| PATCH | `/v1/settings/billing/payment-methods/:id/primary` | Bearer | `{}` | Same |
| GET / POST | `/v1/settings/billing/payout-methods` | Bearer | Freelancer payout method payload | `IndividualFinanceScreen`, `BillingPaymentsScreen` |
| DELETE | `/v1/settings/billing/payout-methods/:id` | Bearer | — | Same |
| PATCH | `/v1/settings/billing/payout-methods/:id/primary` | Bearer | `{}` | Same |
| GET | `/v1/me/wallet` | Bearer | — | `IndividualDashboardScreen`, `IndividualFinanceScreen` |
| GET | `/v1/me/wallet/transactions` | Bearer | Query `params` (`limit`, `offset`, etc.) | `IndividualFinanceScreen`, `ClientFinanceScreen` |
| POST | `/v1/me/wallet/withdraw` | Bearer | `{ amount, payout_method_id, idempotency_key }` | `IndividualFinanceScreen` |
| GET | `/v1/me/wallet/withdrawals` | Bearer | Query `params` | `IndividualFinanceScreen` |
| GET | `/v1/me/wallet/withdrawals/:payoutId` | Bearer | — | `IndividualFinanceScreen` |

## 13. Verification & Admin Verification — `verificationApi`

| Method | Endpoint | Auth | Payload / Multipart | Notes |
|---|---|---|---|---|
| GET | `/v1/verification/status` | Bearer | — | 400/404 `"verification record not found"` normalized to `{ status: "not_started", is_verified: false }` |
| GET | `/v1/verification/identity/status` | Bearer | — | Identity KYC status |
| POST | `/v1/verification/identity/submit` | Bearer | `FormData` | Saves `verification_record_id` |
| POST | `/v1/verification/business/submit` | Bearer | `FormData` (`companyName`, `gstNumber`, `panNumber`, `registrationNumber`, `website`, `country`, `bankName`, `accountHolderName`, `accountNumber`, `ifscCode`, `document_gst`, `document_incorporation`, `document_pan`, `document_registration`, `cancelledCheque`) | Saves `verification_record_id` |
| POST | `/v1/verification/resubmit/:recordId` | Bearer | `FormData` | Resubmit rejected KYC |
| GET | `/v1/admin/verification/queue` | Admin | — | Pending verification records |
| POST | `/v1/admin/verification/:id/approve` | Admin | — | Approve KYC |
| POST | `/v1/admin/verification/:id/reject` | Admin | — | Reject KYC |

## 14. Notifications — `notificationsApi`

> **Divergence / OpenAPI Note**: `/v1/settings/notifications` exists in OpenAPI (GET returns per-section keys `project_work`, `messages`, `payments`, `reviews`, `marketing`; PATCH expects flat `{ preferences: { email: bool, push: bool } }`). `/v1/notifications*` feed endpoints are prepared client-side and **session-latched unavailable** on HTTP `404`/`405`/`501` with local AsyncStorage fallback.

| Method | Endpoint | Auth | Payload / Query |
|---|---|---|---|
| GET | `/v1/settings/notifications` | Bearer | — |
| PATCH | `/v1/settings/notifications` | Bearer | `{ preferences: { email: boolean, push: boolean } }` |
| GET | `/v1/notifications` | Bearer | `?account_type=` (latched on 404/405/501) |
| PATCH | `/v1/notifications/:id/read` | Bearer | `{ account_type, read: true }` |
| PATCH | `/v1/notifications/:id/unread` | Bearer | `{ account_type, read: false }` |
| PATCH | `/v1/notifications/read-all` | Bearer | `{ account_type }` |
| DELETE | `/v1/notifications/:id` | Bearer | `?account_type=` |

## 15. Communication & Centrifugo (`/v1/communication/*`) — `communicationApi`

All IDs are `encodeURIComponent`-escaped.

| Method | Endpoint | Payload / Query / Multipart |
|---|---|---|
| GET | `/v1/communication/channels` | Returns `{ dm, party, quest }` |
| POST | `/v1/communication/channels` | `{ recipient_id }` |
| GET | `/v1/communication/token` | Returns `{ token, ws_url }` (use `ws_url` verbatim!) |
| POST | `/v1/communication/centrifugo/subscribe-proxy` | `{ user, channel }` |
| GET | `/v1/communication/search` | `?q=` |
| GET | `/v1/communication/channels/:id` | Channel details |
| PATCH | `/v1/communication/channels/:id/mute` | `{ muted }` |
| GET | `/v1/communication/channels/:id/pinned` | Pinned messages |
| GET | `/v1/communication/channels/:id/members` | Channel members |
| GET | `/v1/communication/channels/:id/messages` | Query `params` (`cursor`) |
| POST | `/v1/communication/channels/:id/messages` | `{ content_text, message_type: "text" }` |
| PATCH | `/v1/communication/channels/:id/messages/:msgId` | `{ content_text }` |
| DELETE | `/v1/communication/channels/:id/messages/:msgId` | Returns `{ tombstone: true }` |
| POST / DELETE | `/v1/communication/channels/:id/messages/:msgId/pin` | Pin / Unpin |
| POST | `/v1/communication/channels/:id/messages/:msgId/reactions` | `{ emoji }` |
| DELETE | `/v1/communication/channels/:id/messages/:msgId/reactions/:reactionId` | Remove reaction |
| POST | `/v1/communication/channels/:id/files` | FormData field: `file` |

## 16. Parties & Party Task Management (`/v1/parties/*`, `/v1/party/*`) — `partyApi`

| Method | Endpoint | Payload / Query |
|---|---|---|
| POST | `/v1/parties` | `{ banner_url, description, is_hiring, logo_url, name, slug }` |
| GET | `/v1/parties/my` | — |
| GET | `/v1/parties/available` | `?search=&page=&limit=` |
| GET / PUT / DELETE | `/v1/parties/:partyId` | PUT: `{ banner_url, description, is_hiring, logo_url, name }` |
| POST | `/v1/parties/:partyId/invite` | `{ user_id, message }` |
| GET | `/v1/parties/:partyId/invitations` | — |
| POST | `/v1/parties/invitation/:invitationId/accept` | — |
| POST | `/v1/parties/invitation/:invitationId/reject` | `{ reason }` |
| GET | `/v1/parties/:partyId/members` | — |
| DELETE | `/v1/parties/:partyId/member/:memberId` | — |
| POST | `/v1/parties/:partyId/leave` | `{ reason }` |
| GET / POST | `/v1/parties/:partyId/portfolio` | `{ description, github_url, image_url, project_url, title }` |
| PUT / DELETE | `/v1/parties/portfolio/:portfolioId` | Same 5 fields |
| GET / POST | `/v1/parties/:partyId/skills` | `{ experience_level, skill_name }` |
| PUT / DELETE | `/v1/parties/skills/:skillId` | Same 2 fields |
| GET | `/v1/party/task-management/quests/active` | — |
| GET | `/v1/party/task-management/dashboard` | `?quest_id=` |
| GET | `/v1/party/task-management/members` | `?quest_id=` |
| POST | `/v1/party/task-management/milestones/:m/assign` | `{ member_ids, start_date, end_date, note }` |
| GET | `/v1/party/task-management/milestones/:m/assignments` | — |

## 17. Legacy Teams (`/v1/teams/*`) — `teamsApi`

`POST /v1/teams`, `GET /v1/teams/my`, `GET/PUT/DELETE /v1/teams/:teamId`, `POST /v1/teams/invitation/:id/{accept,reject}`, `POST /v1/teams/:teamId/invite`, `POST /v1/teams/:teamId/leave`, `DELETE /v1/teams/:teamId/member/:memberId`, `POST /v1/teams/:teamId/portfolio`, `PUT/DELETE /v1/teams/portfolio/:id`, `POST /v1/teams/:teamId/skills`, `PUT/DELETE /v1/teams/skills/:id`.

## 18. Guild Hall (`/v1/guildhall/*`) — Discovered in `shared/GuildHall/` (Absent from web `endpoints.js`!)

| Method | Endpoint | Auth | Payload | Mobile Screen |
|---|---|---|---|---|
| GET | `/v1/guildhall/posts` | Bearer | — | `GuildHallScreen` |
| POST | `/v1/guildhall/posts` | Bearer | `{ type, title, content, details?: { options } }` | `CreatePostModal` |
| PATCH | `/v1/guildhall/posts/:id` | Bearer | `{ title, content }` | `GuildHallScreen` |
| DELETE | `/v1/guildhall/posts/:id` | Bearer | — | `GuildHallScreen` |
| PUT / DELETE | `/v1/guildhall/posts/:id/like` | Bearer | — | `GuildHallScreen` |
| POST | `/v1/guildhall/posts/:id/votes` | Bearer | `{ option }` | `GuildHallScreen` |
| GET | `/v1/guildhall/posts/:id/results` | Bearer | — | `GuildHallScreen` |
| GET / POST | `/v1/guildhall/posts/:id/comments` | Bearer | POST: `{ content }` | `PostCommentsModal` |
| PATCH / DELETE | `/v1/guildhall/comments/:commentId` | Bearer | PATCH: `{ content }` | `PostCommentsModal` |

## 19. Features Without Backend Endpoints (Honestly Flagged)

1. **Subscription Checkout** (`Subscription.jsx`) — explicitly documented local preview only.
2. **User Search for Party Invites** (`InviteMembersStep.jsx`) — backend endpoint missing.
3. **Party Join Request Submission & Invitee Inbox** (`RequestJoin.jsx`, `AppliedParty.jsx`) — backend endpoint missing.
4. **Party Leadership Transfer** (`PartyExit.jsx` `/leave-lead`) — backend endpoint missing.
5. **Guild Hall Nested Comment Replies, Comment Likes, Post Tags/Media Upload, Poll Undo Vote, Halls Directory Join** — local UI only on website.
6. **Reviews & Feedback** (`Reviews.jsx`) — no API endpoint.
7. **Help & Support Ticket Submission** (`HelpSupport.jsx`) — no API endpoint.
8. **Agency Dashboard / Projects / Clients / Team / Payments / Reports** — 9-line stubs on website.
9. **Admin Users / Agencies / Clients / Freelancers / Projects / Reports / Analytics / CMS** — 9-line stubs on website.
10. **Tax Document File Downloads (Form 16A, GST Invoices)** — no dedicated download endpoint in website.
11. **Notifications Feed (`/v1/notifications`)** — prepared on client; gracefully falls back to AsyncStorage when backend returns 404/405/501.
