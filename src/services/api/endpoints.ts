/**
 * Centralized verified API endpoint registry for TechGuild.
 * Every endpoint is audited from the existing TechGuild website source.
 */
export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh-token',
    REGISTER_ACCOUNT_TYPE: '/auth/register/account-type',
    ACCOUNT_TYPE: '/auth/account-type',
    CHANGE_PASSWORD: '/auth/change-password',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    RESEND_VERIFICATION: '/auth/resend-verification',
    VERIFY_EMAIL: '/auth/verify-email',
    ACCOUNT: '/auth/account',
    TWO_FA: {
      SETUP: '/auth/2fa/setup',
      VERIFY_SETUP: '/auth/2fa/verify-setup',
      VERIFY_LOGIN: '/auth/2fa/verify-login',
      VERIFY_RECOVERY_CODE: '/auth/2fa/verify-recovery-code',
      DISABLE: '/auth/2fa/disable',
      REGENERATE_RECOVERY_CODES: '/auth/2fa/recovery-codes/regenerate',
    },
  },

  OAUTH: {
    GOOGLE_LOGIN: '/oauth/google/login',
    GOOGLE_CALLBACK: '/oauth/google/callback',
    GITHUB_LOGIN: '/oauth/github/login',
    GITHUB_CALLBACK: '/oauth/github/callback',
  },

  PROFILE: {
    BASE: '/v1/profile',
    INDIVIDUAL: '/v1/profile/individual',
    AGENCY: '/v1/profile/agency',
    CLIENT: '/v1/profile/client',
    AVATAR: '/v1/profile/avatar',
    COVER: '/v1/profile/cover',
    LOGO: '/v1/profile/logo',
    UPLOAD_RESUME: '/v1/profile/upload-resume',
    RESUME: '/v1/profile/resume',
    CHECK_SLUG: '/v1/profile/check-slug',
    SLUG: '/v1/profile/slug',
    POINTS: '/v1/profile/points',
    EXPORT: '/v1/profile/export',
    PUBLIC_PROFILE: (slug: string) => `/v1/u/${encodeURIComponent(slug)}`,
  },

  PROJECTS: {
    BASE: '/v1/projects',
    MY: '/v1/projects/my',
    SEARCH: '/v1/projects/search',
    DETAIL: (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}`,
    PUBLISH: (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}/publish`,
    CLOSE: (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}/close`,
    REOPEN: (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}/reopen`,
  },

  QUESTS: {
    BASE: '/v1/quests',
    ACTIVITY: '/v1/quests/activity',
    BOARD_SUMMARY: '/v1/quests/board/summary',
    CLIENT_SUMMARY: '/v1/quests/client/summary',
    MY_WORK: '/v1/quests/my-work',
    SAVED: '/v1/quests/saved',
    DETAIL: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}`,
    QUEST_ACTIVITY: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/activity`,
    PUBLISH: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/publish`,
    REJECT: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/reject`,
    SAVE: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/save`,
    APPLY: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/apply`,
    APPLICATIONS: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/applications`,
    APPLICATION_DETAIL: (questId: string, applicationId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/applications/${encodeURIComponent(applicationId)}`,
    ACCEPT_APPLICATION: (questId: string, applicationId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/applications/${encodeURIComponent(applicationId)}/accept`,
    REJECT_APPLICATION: (questId: string, applicationId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/applications/${encodeURIComponent(applicationId)}/reject`,
    SHORTLIST_APPLICATION: (questId: string, applicationId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/applications/${encodeURIComponent(applicationId)}/shortlist`,
    WITHDRAW_APPLICATION: (questId: string, applicationId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/applications/${encodeURIComponent(applicationId)}/withdraw`,
    MILESTONES: (questId: string) => `/v1/quests/${encodeURIComponent(questId)}/milestones`,
    APPROVE_ROADMAP: (questId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/approve-roadmap`,
    SUBMIT_ROADMAP: (questId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/submit-roadmap`,
    MILESTONE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}`,
    UPLOAD_MILESTONE_ATTACHMENT: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/attachments`,
    DELETE_MILESTONE_ATTACHMENT: (questId: string, milestoneId: string, attachmentId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/attachments/${encodeURIComponent(attachmentId)}`,
    APPROVE_MILESTONE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/approve`,
    CANCEL_MILESTONE_APPROVAL: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/cancel-approval`,
    FUND_MILESTONE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/fund`,
    CONFIRM_MILESTONE_FUNDING: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/fund/confirm`,
    MILESTONE_PAYMENT: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/payment`,
    MILESTONE_REFUND: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/refund`,
    RELEASE_MILESTONE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/release`,
    REQUEST_MILESTONE_REVISION: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/request-revision`,
    RESUBMIT_MILESTONE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/resubmit`,
    MILESTONE_REVISIONS: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/revisions`,
    SEND_MILESTONE_FOR_REVIEW: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/send-for-review`,
    SUBMIT_MILESTONE_FOR_RELEASE: (questId: string, milestoneId: string) =>
      `/v1/quests/${encodeURIComponent(questId)}/milestones/${encodeURIComponent(milestoneId)}/submit-for-release`,
  },

  FREELANCER_TASK_MANAGEMENT: {
    SUMMARY: '/v1/freelancer/task-management/summary',
    ACTIVE_QUESTS: '/v1/freelancer/task-management/quests/active',
    QUEST_DASHBOARD: (questId: string) =>
      `/v1/freelancer/task-management/quests/${encodeURIComponent(questId)}/dashboard`,
    ACTIVITIES: '/v1/freelancer/task-management/activities',
    EXPORTED_PACKAGES: '/v1/freelancer/task-management/exported-packages',
    EXPORT_PACKAGE: (milestoneId: string) =>
      `/v1/freelancer/task-management/milestones/${encodeURIComponent(milestoneId)}/export-package`,
    SUBMIT_WORK: (milestoneId: string) =>
      `/v1/freelancer/task-management/milestones/${encodeURIComponent(milestoneId)}/submit-work`,
    VERIFY_MILESTONE: (milestoneId: string) =>
      `/v1/freelancer/task-management/milestones/${encodeURIComponent(milestoneId)}/verify`,
  },

  CLIENT_TASK_MANAGEMENT: {
    METRICS: '/v1/client/task-management/metrics',
    ACTIVE_QUESTS: '/v1/client/task-management/quests/active',
    QUEST_ACTIVITIES: (questId: string) =>
      `/v1/client/task-management/quests/${encodeURIComponent(questId)}/activities`,
    APPROVE_QUEST: (questId: string) =>
      `/v1/client/task-management/quests/${encodeURIComponent(questId)}/approve`,
    CANCEL_QUEST_APPROVAL: (questId: string) =>
      `/v1/client/task-management/quests/${encodeURIComponent(questId)}/cancel-approval`,
    QUEST_DASHBOARD: (questId: string) =>
      `/v1/client/task-management/quests/${encodeURIComponent(questId)}/dashboard`,
    QUEST_MILESTONES: (questId: string) =>
      `/v1/client/task-management/quests/${encodeURIComponent(questId)}/milestones`,
    MILESTONE: (milestoneId: string) =>
      `/v1/client/task-management/milestones/${encodeURIComponent(milestoneId)}`,
    APPROVE_MILESTONE: (milestoneId: string) =>
      `/v1/client/task-management/milestones/${encodeURIComponent(milestoneId)}/approve`,
    CANCEL_MILESTONE_APPROVAL: (milestoneId: string) =>
      `/v1/client/task-management/milestones/${encodeURIComponent(milestoneId)}/cancel-approval`,
    MILESTONE_TASKS: (milestoneId: string) =>
      `/v1/client/task-management/milestones/${encodeURIComponent(milestoneId)}/tasks`,
    TASK_STATUS: (taskId: string) =>
      `/v1/client/task-management/tasks/${encodeURIComponent(taskId)}/status`,
  },

  APPLICATIONS: {
    MY: '/v1/applications/my',
    APPLY: (projectId: string) => `/v1/projects/${encodeURIComponent(projectId)}/apply`,
    PROJECT_APPLICATIONS: (projectId: string) =>
      `/v1/projects/${encodeURIComponent(projectId)}/applications`,
    DETAIL: (applicationId: string) => `/v1/applications/${encodeURIComponent(applicationId)}`,
    ACCEPT: (applicationId: string) =>
      `/v1/applications/${encodeURIComponent(applicationId)}/accept`,
    SHORTLIST: (applicationId: string) =>
      `/v1/applications/${encodeURIComponent(applicationId)}/shortlist`,
    REJECT: (applicationId: string) =>
      `/v1/applications/${encodeURIComponent(applicationId)}/reject`,
  },

  CONTRACTS: {
    BASE: '/contracts',
    CLIENT: '/contracts/client',
    FREELANCER: '/contracts/freelancer',
    DETAIL: (id: string) => `/contracts/${encodeURIComponent(id)}`,
    SIGN: (id: string) => `/contracts/${encodeURIComponent(id)}/sign`,
    COMPLETE: (id: string) => `/contracts/${encodeURIComponent(id)}/complete`,
    CANCEL: (id: string) => `/contracts/${encodeURIComponent(id)}/cancel`,
  },

  MILESTONES: {
    BASE: '/milestones',
    CONTRACT: (contractId: string) => `/milestones/contract/${encodeURIComponent(contractId)}`,
    DETAIL: (id: string) => `/milestones/${encodeURIComponent(id)}`,
    SUBMIT: (id: string) => `/milestones/${encodeURIComponent(id)}/submit`,
    APPROVE: (id: string) => `/milestones/${encodeURIComponent(id)}/approve`,
    REJECT: (id: string) => `/milestones/${encodeURIComponent(id)}/reject`,
    PAY: (id: string) => `/milestones/${encodeURIComponent(id)}/pay`,
  },

  SETTINGS: {
    ACCOUNT: '/v1/settings/account',
    ACCOUNT_DEACTIVATE: '/v1/settings/account/deactivate',
    EMAIL_CHANGE: '/v1/settings/account/email',
    EMAIL_CHANGE_VERIFY: '/v1/settings/account/email/verify',
    NOTIFICATIONS: '/v1/settings/notifications',
    PRIVACY: '/v1/settings/privacy',
    SESSIONS: '/v1/settings/sessions',
    SESSIONS_OTHERS: '/v1/settings/sessions/others',
    SESSION_DETAIL: (id: string) => `/v1/settings/sessions/${encodeURIComponent(id)}`,
  },

  HELP: {
    TICKET: '/v1/help/ticket',
    TICKETS: '/v1/help/tickets',
    TICKET_DETAIL: (tid: string) => `/v1/help/ticket/${encodeURIComponent(tid)}`,
    FEEDBACK: '/v1/help/feedback',
  },

  ADMIN_HELP: {
    TICKETS: '/v1/admin/help/tickets',
    TICKET_DETAIL: (tid: string) => `/v1/admin/help/ticket/${encodeURIComponent(tid)}`,
    TICKET_STATUS: (tid: string) => `/v1/admin/help/ticket/${encodeURIComponent(tid)}/status`,
    FEEDBACK: '/v1/admin/help/feedback',
  },

  LOCATIONS: {
    COUNTRIES: '/v1/locations/countries',
    CITIES: '/v1/locations/cities',
  },

  ADMIN_VERIFICATION: {
    QUEUE: '/v1/admin/verification/queue',
    AI_AUTO_ELIGIBLE: '/v1/admin/verification/ai-auto-eligible',
    BULK_APPROVE: '/v1/admin/verification/bulk-approve',
    MANUAL_REVIEW: '/v1/admin/verification/manual-review',
    DETAIL: (id: string) => `/v1/admin/verification/${encodeURIComponent(id)}/detail`,
    ESCALATE: (id: string) => `/v1/admin/verification/${encodeURIComponent(id)}/escalate`,
    REVIEW: (id: string) => `/v1/admin/verification/${encodeURIComponent(id)}/review`,
  },

  SUBMISSIONS: {
    BASE: '/v1/submissions',
    MILESTONE: (milestoneId: string) =>
      `/v1/submissions/milestone/${encodeURIComponent(milestoneId)}`,
    DETAIL: (id: string) => `/v1/submissions/${encodeURIComponent(id)}`,
    APPROVE: (id: string) => `/v1/submissions/${encodeURIComponent(id)}/approve`,
    REJECT: (id: string) => `/v1/submissions/${encodeURIComponent(id)}/reject`,
  },

  TEAMS: {
    BASE: '/v1/teams',
    MY: '/v1/teams/my',
    DETAIL: (teamId: string) => `/v1/teams/${encodeURIComponent(teamId)}`,
    ACCEPT_INVITATION: (invitationId: string) =>
      `/v1/teams/invitation/${encodeURIComponent(invitationId)}/accept`,
    REJECT_INVITATION: (invitationId: string) =>
      `/v1/teams/invitation/${encodeURIComponent(invitationId)}/reject`,
    INVITE: (teamId: string) => `/v1/teams/${encodeURIComponent(teamId)}/invite`,
    LEAVE: (teamId: string) => `/v1/teams/${encodeURIComponent(teamId)}/leave`,
    MEMBER: (teamId: string, memberId: string) =>
      `/v1/teams/${encodeURIComponent(teamId)}/member/${encodeURIComponent(memberId)}`,
    PORTFOLIO: (teamId: string) => `/v1/teams/${encodeURIComponent(teamId)}/portfolio`,
    PORTFOLIO_DETAIL: (portfolioId: string) =>
      `/v1/teams/portfolio/${encodeURIComponent(portfolioId)}`,
    SKILLS: (teamId: string) => `/v1/teams/${encodeURIComponent(teamId)}/skills`,
    SKILLS_DETAIL: (skillId: string) => `/v1/teams/skills/${encodeURIComponent(skillId)}`,
  },

  VERIFICATION: {
    STATUS: '/v1/verification/status',
    INDIVIDUAL_INFO: '/v1/verification/individual/info',
    BUSINESS_INFO: '/v1/verification/business/info',
    UPLOAD: '/v1/verification/upload',
    BANK_DETAILS: '/v1/verification/bank-details',
    SUBMIT: '/v1/verification/submit',
  },

  BILLING: {
    SETTINGS: '/v1/settings/billing',
    CLIENT_PAYMENT_METHODS: '/v1/settings/billing/payment-methods',
    CLIENT_PAYMENT_METHOD_DETAIL: (id: string) =>
      `/v1/settings/billing/payment-methods/${encodeURIComponent(id)}`,
    CLIENT_PAYMENT_METHOD_PRIMARY: (id: string) =>
      `/v1/settings/billing/payment-methods/${encodeURIComponent(id)}/primary`,
    PAYOUT_METHODS: '/v1/settings/billing/payout-methods',
    PAYOUT_METHOD_DETAIL: (id: string) =>
      `/v1/settings/billing/payout-methods/${encodeURIComponent(id)}`,
    PAYOUT_METHOD_PRIMARY: (id: string) =>
      `/v1/settings/billing/payout-methods/${encodeURIComponent(id)}/primary`,
  },

  WALLET: {
    BASE: '/v1/me/wallet',
    TRANSACTIONS: '/v1/me/wallet/transactions',
    WITHDRAW: '/v1/me/wallet/withdraw',
    WITHDRAWALS: '/v1/me/wallet/withdrawals',
    WITHDRAWAL_DETAIL: (payoutId: string) =>
      `/v1/me/wallet/withdrawals/${encodeURIComponent(payoutId)}`,
  },

  NOTIFICATIONS: {
    BASE: '/v1/notifications',
    MARK_READ: (id: string) => `/v1/notifications/${encodeURIComponent(id)}/read`,
    MARK_UNREAD: (id: string) => `/v1/notifications/${encodeURIComponent(id)}/unread`,
    MARK_ALL_READ: '/v1/notifications/read-all',
    DELETE: (id: string) => `/v1/notifications/${encodeURIComponent(id)}`,
  },

  COMMUNICATION: {
    CHANNELS: '/v1/communication/channels',
    TEMPORARY_CHATS: '/v1/communication/temporary-chats',
    SEARCH: '/v1/communication/search',
    CENTRIFUGO_TOKEN: '/v1/communication/token',
    CHANNEL: (channelId: string) => `/v1/communication/channels/${encodeURIComponent(channelId)}`,
    CHANNEL_END: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/end`,
    CHANNEL_MUTE: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/mute`,
    PINNED_CHANNEL_MESSAGES: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/pinned`,
    CHANNEL_MEMBERS: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/members`,
    CHANNEL_MESSAGES: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/messages`,
    CHANNEL_MESSAGE: (channelId: string, messageId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}`,
    PIN_CHANNEL_MESSAGE: (channelId: string, messageId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}/pin`,
    CHANNEL_MESSAGE_REACTIONS: (channelId: string, messageId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}/reactions`,
    CHANNEL_MESSAGE_REACTION: (channelId: string, messageId: string, reactionId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}/reactions/${encodeURIComponent(reactionId)}`,
    CHANNEL_FILES: (channelId: string) =>
      `/v1/communication/channels/${encodeURIComponent(channelId)}/files`,
    CENTRIFUGO_SUBSCRIBE_PROXY: '/v1/communication/centrifugo/subscribe-proxy',
  },

  PARTIES: {
    BASE: '/v1/parties',
    MY: '/v1/parties/my',
    AVAILABLE: '/v1/parties/available',
    DETAIL: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}`,
    INVITE: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/invite`,
    INVITATIONS: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/invitations`,
    ACCEPT_INVITATION: (invitationId: string) =>
      `/v1/parties/invitation/${encodeURIComponent(invitationId)}/accept`,
    REJECT_INVITATION: (invitationId: string) =>
      `/v1/parties/invitation/${encodeURIComponent(invitationId)}/reject`,
    MEMBERS: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/members`,
    MEMBER: (partyId: string, memberId: string) =>
      `/v1/parties/${encodeURIComponent(partyId)}/member/${encodeURIComponent(memberId)}`,
    PORTFOLIO: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/portfolio`,
    PORTFOLIO_DETAIL: (portfolioId: string) =>
      `/v1/parties/portfolio/${encodeURIComponent(portfolioId)}`,
    SKILLS: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/skills`,
    SKILLS_DETAIL: (skillId: string) => `/v1/parties/skills/${encodeURIComponent(skillId)}`,
    LEAVE: (partyId: string) => `/v1/parties/${encodeURIComponent(partyId)}/leave`,
    TASK_MANAGEMENT: {
      ACTIVE_QUESTS: '/v1/party/task-management/quests/active',
      DASHBOARD: '/v1/party/task-management/dashboard',
      MEMBERS: '/v1/party/task-management/members',
      ASSIGN_MILESTONE: (milestoneId: string) =>
        `/v1/party/task-management/milestones/${encodeURIComponent(milestoneId)}/assign`,
      MILESTONE_ASSIGNMENTS: (milestoneId: string) =>
        `/v1/party/task-management/milestones/${encodeURIComponent(milestoneId)}/assignments`,
    },
  },

  GUILDHALL: {
    POSTS: '/v1/guildhall/posts',
    POST_DETAIL: (postId: string) => `/v1/guildhall/posts/${encodeURIComponent(postId)}`,
    POST_LIKE: (postId: string) => `/v1/guildhall/posts/${encodeURIComponent(postId)}/like`,
    POST_VOTES: (postId: string) => `/v1/guildhall/posts/${encodeURIComponent(postId)}/votes`,
    POST_RESULTS: (postId: string) => `/v1/guildhall/posts/${encodeURIComponent(postId)}/results`,
    POST_COMMENTS: (postId: string) => `/v1/guildhall/posts/${encodeURIComponent(postId)}/comments`,
    COMMENT_DETAIL: (commentId: string) =>
      `/v1/guildhall/comments/${encodeURIComponent(commentId)}`,
  },
} as const;
