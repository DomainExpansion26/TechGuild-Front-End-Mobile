# TechGuild Mobile — Implementation Checklist

Track every phase from initial setup to production readiness.
Legend: `[x]` Done | `[~]` In Progress | `[ ]` Pending | `[!]` Blocked / Requires External Action (e.g., macOS for iOS build)

---

## PHASE 0 — Project Setup & Analysis
- [x] Full audit of existing React.js website (`Techguild_FrontEnd`) — zero modifications made
- [x] Create `docs/WEBSITE_TO_MOBILE_MAPPING.md`
- [x] Create `docs/API_INVENTORY.md`
- [x] Create `docs/IMPLEMENTATION_CHECKLIST.md`
- [x] Initialize standalone React Native CLI project at `d:\BachatGat app\TechGuild\TechGuild`
- [x] Configure TypeScript strict mode (`tsconfig.json` + path aliases)
- [x] Copy branding assets (`logo.png`, `brand-mark.png`, `techguild-icon.png`, `hero.png`, `party-hero.jpg`, `dashboard-bg.jpg`, `guild-card-front.png`, `guild-card-back.png`, `tick.png`, `mail.png`, `mail-comment.png`)
- [ ] Bundle Inter font (400/500/600/700) TTFs in `src/assets/fonts/` and run `npx react-native-asset` (`src/assets/fonts/` is currently empty; system font fallback active)
- [x] Install compatible dependencies (Navigation, Redux Toolkit, Axios, Config, Keychain, AsyncStorage, Centrifuge, Razorpay, Lucide, SVG, Linear Gradient, Image Picker, Documents Picker, Blob Util, Share, DateTimePicker, InAppBrowser, Clipboard, BootSplash, Reanimated, Gesture Handler, Screens, Safe Area)
- [x] Configure `.env.example`, `.env`, `.gitignore`

## PHASE 1 — Foundation
- [x] Theme tokens (`colors.ts`, `typography.ts`, `spacing.ts`, `radius.ts`, `shadows.ts`, `index.ts`)
- [x] Constants (`strings.ts`, `ranks.ts`)
- [x] Secure Storage (`keychainStorage.ts`, `asyncStorage.ts`, `sessionEvents.ts`)
- [x] Centralized Axios client (`apiClient.ts`) w/ Keychain Bearer injection, single-flight 401 refresh queue, HTML error stripping, multipart support
- [x] Complete `endpoints.ts` (all 18 sections + `/v1/guildhall/*`)
- [x] Typed API service modules (incl. `guildHallApi.ts`)
- [x] Permissions & RBAC (`roles.ts`, `permissions.ts`, `rolePermissions.ts`, `accessControl.ts`, `usePermission.ts`)
- [x] Redux Toolkit store (`snackbarSlice`, `authSlice`, `notificationsSlice`)
- [x] Utility helpers (`formatApiError.ts`, `postLoginRoute.ts`, `currency.ts`, `validators.ts`, `date.ts`, `jwt.ts`, `receiptBuilder.ts`) — incl. Discover-before-RuPay card brand fix
- [x] Core UI components (Buttons, Inputs, PasswordInput, OtpInput, Cards, GuildCard, MetricCard, TrustCard, Badges, Chips, Modals, Loaders, Snackbar, EmptyState, ErrorState, BrandLogo, Stepper, Toggle, Header, SearchBar, Divider, Avatar)

## PHASE 2 — Authentication Module
- [x] Welcome / Onboarding Screen + Public Quest Board preview
- [x] Login Screen (email/password, remember email, 2FA handoff, unverified email redirect w/ cleanup, Google/GitHub OAuth via shared `oauthLauncher.ts`)
- [x] Register Screen (validation, Terms/Privacy links, pending user save, Google/GitHub OAuth)
- [x] Account Type Selection Screen (Individual, Client, Agency + Sign Out escape hatch)
- [x] Email Verification Pending Screen (60s resend cooldown)
- [x] Email Verified Screen (deep link token handling + 4-step TP tracker)
- [x] Forgot Password Screen
- [x] Reset Password Screen (deep link token handling, query > path precedence)
- [x] Two-Factor Authentication Screen (6-digit TOTP & 9-char recovery code)
- [x] OAuth Callback Screen (deep link + InAppBrowser + `+` query decoding + role resolution)
- [x] Legal Info Screen (Terms, Privacy, Security — mounted across all navigators)

## PHASE 3 — Navigation & UI Kit
- [x] Deep linking configuration (`linking.ts`, `techguild://` scheme, Universal Links / App Links config, all verify-email/reset-password/legal aliases, nested authenticated drawer routes)
- [x] `RootNavigator.tsx` with Auth/Role guards & expiry reset
- [x] `IndividualNavigator` (Bottom Tabs: Dashboard, Quests, Messages, Tasks, More + Drawer + Stacks + `LegalInfo`)
- [x] `ClientNavigator` (Bottom Tabs: Dashboard, Quests, Messages, Tasks, More + Drawer + Stacks + `ClientActiveQuests` + `LegalInfo`)
- [x] `AgencyNavigator` (including `agency_admin` role fix + `HelpSupport` + `LegalInfo`)
- [x] `AdminNavigator` (`HelpSupport` + `LegalInfo`)

## PHASE 4 — Individual / Freelancer Module
- [x] Individual Dashboard + Trust History Modal + My Active Quests preview (live API hydration)
- [x] 5-Step Individual Profile Wizard + local draft + live city suggestions (`settingsApi.searchCities`)
- [x] Individual Whole Profile (Guild Card, avatar upload/delete, resume upload/open/delete, export & share)
- [x] Quest Board (Overview, Explore, Saved tabs, Search, Sort, Filters for type/timeline/max_budget/skills, Cursor Pagination, Save/Unsave, Quest Details, live Apply Modal)
- [x] My Applications (All, Pending incl. `submitted`, Shortlisted, Accepted + Withdraw)
- [x] Task Management / Active Quests (KPIs, Milestone CRUD w/ validated dates, Roadmap submit, Edit Milestone, Attachments, Work Submission, Previous Submissions list, Revisions, Submit for Release)
- [x] Rank Progression Screen (F→SSS live TP & ladder)
- [x] Reviews & Feedback Screen (honest empty state)
- [x] Individual KYC Verification (live multipart submit/resubmit, camera selfie, proper status rendering)
- [x] Help & Support Screen

## PHASE 5 — Party Management Module
- [x] Party Formation Landing (auto-routes lead vs member)
- [x] Create Party 5-Step Wizard (Details w/ logo upload & slug check, Members w/ invite link & honest notice, Skills/Positions, Review, Success) + AsyncStorage draft
- [x] Join Party (Browse w/ search, Party Detail, Eligibility checklist, Join Request w/ honest notice)
- [x] Applied Parties (honest notice + recommended parties)
- [x] Party Lead Dashboard (Edit Party + Logo, Members, Invitations list & Invite by UUID, Skills CRUD w/ edit, Portfolio CRUD w/ edit, Active Quest Milestone Assignments)
- [x] Party Member Dashboard (Overview, Quests, Members, Activity notice)
- [x] Leave Party / Leadership Transfer (member leave live; lead transfer honest notice)
- [x] Delete Party (Active Quests & KYC status checklist + exact name confirm)
- [x] Legacy Teams Screen (`/v1/teams/*`)

## PHASE 6 — Client Module
- [x] Client Dashboard + Service Categories Modal + Trust History Modal + Budget Guide Modal + Active Quests preview + Help link
- [x] 3-Step Client Profile Wizard (Company Info w/ logo, dial codes, all industries, hiring preferences, review, AsyncStorage draft)
- [x] Client Whole Profile (Company Guild Card, logo upload/delete, hiring stats via `projectsApi.getMyProjects`, quick edit w/ slug check & `show_trust_points`, export/share)
- [x] Client Quest Board + 4-Step Create/Edit/Publish Wizard (prefills on edit/duplicate, all categories) + Cancel/Publish Draft + Quest Detail
- [x] Client Active Quests Screen (`ClientActiveQuestsScreen.tsx` + milestone progress)
- [x] Client Applications (view, search, status filter tabs, sort toggle, Accept, Reject w/ reason)
- [x] Client Task Management (5 KPIs incl. Upcoming Deadlines, Approve/Cancel Quest, Quest Dashboard KPIs & Activities, Approve Roadmap, Milestone Create/Delete/Approve/Cancel/Revision, Tasks Create & status toggle)
- [x] Company Reputation Screen (live TP & verification status)
- [x] Verification Hub (Business KYC w/ status check, resubmit & full bank list + Individual KYC)
- [x] Client Help & Support Screen

## PHASE 7 — Shared Features
- [x] Real-time Messaging (Centrifugo SDK using backend `ws_url`, DM/Party/Quest channels, live message search API, older message pagination, send/edit/delete/pin/pinned-list/react/remove-reaction/upload/attachment-links, mute, members, cleanup)
- [x] Guild Hall (live feed, format filters, 6 post formats, edit/delete own posts, polls/voting/live results, likes, comments w/ edit/delete, Halls directory, honest notices for local-only features)
- [x] Notifications (Today/Yesterday/This Week grouping, All/Unread/Messages/Support tabs, role-specific categories, KPIs, read/unread/all/delete, action URL navigation, settings link, session-latched AsyncStorage fallback)
- [x] Subscription Preview (Monthly/Yearly, Basic/Advanced, feature comparison, interactive 5 Add-ons preview estimate, FAQ, explicit non-integrated checkout banner)
- [x] Settings Suite (Profile, Account Security w/ live account status, Change Password & Sessions, 2FA Setup/QR/Recovery/Disable, Notifications Prefs, Privacy + Legal links + Export Data, Billing/Payout Methods, Deactivate/Delete, Sign Out)

## PHASE 8 — Finance & Razorpay Module
- [x] Freelancer Finance (7 tabs: Overview, Withdraw Funds wizard w/ idempotency, Withdrawal History, Escrow, Transactions + Detail, Payout Methods w/ IFSC lookup, Tax Docs)
- [x] Client Finance (5 tabs: Overview KPIs, Escrow w/ live Razorpay Native Checkout + Backend Confirm + Release + Refund + Payment/Refund Status check, Transactions + Detail, Payment Methods w/ IFSC lookup, Tax Docs)
- [x] Receipt & Statement download + Share (`react-native-blob-util` + `react-native-share`)
- [x] Copy Transaction IDs (`@react-native-clipboard/clipboard`)

## PHASE 9 — Agency & Admin Modules
- [x] Agency Module (Dashboard, Projects, Clients, Team, Payments, Reports — documented placeholders matching web; live shared Settings, Help & Legal)
- [x] Admin Module (Dashboard, Users, Agencies, Clients, Freelancers, Projects, Reports, Analytics, CMS — documented placeholders; live shared Settings, Help & Legal)
- [x] Admin Payments Escrow Ledger (All Payments, Disputes, Reconciliation, Audit Log, Hold/Release/Refund inspection, CSV export & share, clear preview badge)
- [x] Admin Verification Queue (live wired to `ENDPOINTS.ADMIN_VERIFICATION`)

## PHASE 10 — Quality Assurance & Testing
- [x] `npx tsc --noEmit` passes with 0 errors (`TSC_EXIT=0`)
- [x] Unit & UI tests (`validatorsAndUtils`, `permissions`, `payloadBuilders`, `apiAndPayments`, `authUI`, `linkingAndOAuth`, `App`)
- [x] Jest test suites passed (`linkingAndOAuth`, `validatorsAndUtils`, `permissions`, `payloadBuilders`, `apiAndPayments`, `authUI` — 22/22 tests passed; `App.test.tsx` not executed in this run)
- [ ] Android Debug build (`gradlew assembleDebug`)
- [ ] Android Release build (`gradlew assembleRelease` / `bundleRelease`)
- [!] iOS `pod install`, `run-ios`, and Archive (requires macOS — documented in `DEPLOYMENT_GUIDE.md`)

## PHASE 11 — Production Release & Deployment Docs
- [x] Android `AndroidManifest.xml` (permissions, `techguild://` scheme, App Links intent filter)
- [x] iOS `Info.plist` (camera/photo permissions, `techguild` URL scheme)
- [x] Create `docs/DEPLOYMENT_GUIDE.md`
