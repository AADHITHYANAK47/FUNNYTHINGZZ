export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  thumbnailUrl: string;
  instagramUrl: string | null;
  published: boolean;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InstagramAccountProfile {
  igUserId: string;
  username: string;
  name: string | null;
  biography: string | null;
  website: string | null;
  resolvedProfilePictureUrl: string | null;
  followersCount: number | null;
  followsCount: number | null;
  mediaCount: number | null;
  lastSyncedAt: string | null;
}

export interface InstagramMedia {
  id: string;
  instagramMediaId: string;
  caption: string | null;
  mediaType: string;
  mediaProductType: string | null;
  resolvedThumbnailUrl: string;
  thumbnailStoragePath: string | null;
  originalThumbnailUrl: string;
  permalink: string;
  publishedAt: string | null;
  publishedDateIst: string | null;
  publishedTimeIst: string | null;
  currentViews: number | null;
  reach: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saved: number | null;
  totalInteractions: number | null;
  avgWatchTimeMs: number | null;
  totalWatchTimeMs: number | null;
  followerReach: number | null;
  nonFollowerReach: number | null;
  skipRate: number | null;
  category: string;
  title: string;
  isFeatured: boolean;
  isPublished: boolean;
  lastSyncedAt: string;
}

export interface MediaSnapshotPoint {
  date: string;
  views: number | null;
  reach: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saved: number | null;
  totalInteractions: number | null;
}

export interface MediaDetailResponse {
  media: InstagramMedia;
  historicalSnapshots: MediaSnapshotPoint[];
}

export interface StoryInsightItem {
  id: string;
  instagramStoryId: string;
  caption: string | null;
  mediaType: string;
  resolvedThumbnailUrl: string | null;
  permalink: string | null;
  publishedAt: string | null;
  publishedDateIst: string | null;
  publishedTimeIst: string | null;
  views: number | null;
  impressions: number | null;
  reach: number | null;
  replies: number | null;
  shares: number | null;
  tapsForward: number | null;
  swipeForward: number | null;
  tapsBack: number | null;
  exits: number | null;
  linkClicks: number | null;
  expired: boolean;
  lastSyncedAt: string;
}

export interface StoryCollectionInfo {
  slug: string;
  name: string;
  filterLabel: string;
  description: string;
  mediaCount: number;
}

export interface FollowerGrowthPoint {
  date: string;
  followersCount: number | null;
  dailyChange: number | null;
  totalSyncedMediaViews: number | null;
}

export interface DailyViewPoint {
  date: string;
  views: number | null;
  reach: number | null;
  interactions?: number | null;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  saves?: number | null;
  newFollowers?: number | null;
}

export interface MetricValue {
  value: number | null;
  scope: 'LIFETIME' | 'PERIOD' | 'ALL_AVAILABLE_TIME' | 'SUM_OF_SYNCED_MEDIA' | 'SUM_OF_STORED_STORIES' | 'UNAVAILABLE';
  note: string;
}

export interface CompleteAccountOverview {
  apiConfigured: boolean;
  apiAuthorized: boolean;
  syncFresh: boolean;
  preset: string;
  rangeStart: string | null;
  rangeEnd: string | null;
  lastSuccessfulSyncAt: string | null;
  profile: InstagramAccountProfile | null;
  totalAccountViews: MetricValue;
  totalReelViews: MetricValue;
  totalVideoViews: MetricValue;
  totalPostViews: MetricValue;
  totalStoryViews: MetricValue;
  totalLikes: MetricValue;
  totalComments: MetricValue;
  totalShares: MetricValue;
  totalSaves: MetricValue;
  totalInteractions: MetricValue;
  currentFollowers: number | null;
  newFollowers: number | null;
  followerGrowthPercent: number | null;
  profileVisits: MetricValue;
  profileActivity: MetricValue;
  reach: MetricValue;
  accountsReached: MetricValue;
  totalReelsCount: number;
  totalVideosCount: number;
  totalPostsCount: number;
  totalStoriesCount: number;
  followerTimeline: FollowerGrowthPoint[];
  dailyInsightsTimeline: DailyViewPoint[];
  calculationNote: string;
  limitations?: string[];
}

export interface PostingTimeSlotStats {
  slotLabel: string;
  startHourIst: number;
  endHourIst: number;
  postCount: number;
  avgViews: number | null;
  medianViews: number | null;
  avgLikes: number | null;
  avgShares: number | null;
  avgComments: number | null;
  avgInteractions: number | null;
  bestSlot: boolean;
}

export interface PostingTimeAnalysis {
  analyzedMediaCount: number;
  timezone: string;
  disclaimer: string;
  slots: PostingTimeSlotStats[];
}

export interface LeaderboardsResponse {
  topReelsByViews: InstagramMedia[];
  topVideosByViews: InstagramMedia[];
  topStoriesByViews: StoryInsightItem[];
  topPostsByInteractions: InstagramMedia[];
  topByShares: InstagramMedia[];
  topByLikes: InstagramMedia[];
  topByComments: InstagramMedia[];
}

export interface AnalyticsSummary {
  apiConfigured: boolean;
  apiAuthorized: boolean;
  syncFresh: boolean;
  lastSuccessfulSyncAt: string | null;
  lastSyncStatus: string;
  currentFollowers: number | null;
  combinedSyncedMediaViews: number | null;
  last7DaysViews: number | null;
  last30DaysViews: number | null;
  totalReelCount: number;
  totalPublishedMediaCount: number;
  newFollowers: number | null;
  totalLikes: number | null;
  totalComments: number | null;
  totalShares: number | null;
  bestPerformingReel: InstagramMedia | null;
  dailyFollowerGrowth: FollowerGrowthPoint[];
  dailyViewsSeries: DailyViewPoint[];
  categoryCounts: Record<string, number>;
  manualHistoricalFollowers: number | null;
  manualHistoricalViews7d: number | null;
  manualPeriodStart: string | null;
  manualPeriodEnd: string | null;
}

export interface SyncLogItem {
  id: string;
  syncType: string;
  status: string;
  errorMessage: string | null;
  itemsSynced: number;
  startedAt: string;
  completedAt: string | null;
}

export interface SyncStatus {
  apiConfigured: boolean;
  apiAuthorized: boolean;
  supabaseStorageConfigured: boolean;
  connectedUsername: string | null;
  connectedPageName: string | null;
  lastSyncStatus: string;
  lastSuccessfulSyncAt: string | null;
  lastErrorMessage: string | null;
  tokenExpiryWarning: boolean;
  tokenExpiresAt: string | null;
  recentLogs: SyncLogItem[];
}

export interface DiscoveredInstagramPage {
  pageId: string;
  pageName: string;
  igUserId: string;
  igUsername: string;
}

export interface ConnectInstagramPayload {
  accessToken: string;
  igUserId?: string;
  pageId?: string;
  pageName?: string;
  metaAppId?: string;
  metaAppSecret?: string;
}

export interface ManualMediaImportPayload {
  instagramMediaId?: string;
  permalink: string;
  originalThumbnailUrl: string;
  title: string;
  caption?: string;
  mediaType: string;
  category: string;
  publishedAt?: string | null;
  currentViews?: number | null;
  reach?: number | null;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  saved?: number | null;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface MediaUpdatePayload {
  title: string;
  category: string;
  caption?: string;
  currentViews?: number | null;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  saved?: number | null;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface ChannelStats {
  id: string;
  followers: number;
  views7d: number;
  periodStart: string;
  periodEnd: string;
  updatedAt?: string;
}

export interface EnquiryPayload {
  brandName: string;
  contactName: string;
  businessEmail: string;
  websiteOrInstagram?: string;
  collaborationType: string;
  budget?: string;
  message: string;
  companyWebsiteTrap?: string;
}

export interface CollaborationEnquiry {
  id: string;
  brandName: string;
  contactName: string;
  businessEmail: string;
  websiteOrInstagram: string | null;
  collaborationType: string;
  budget: string | null;
  message: string;
  status: 'NEW' | 'REVIEWED' | 'REPLIED' | 'ARCHIVED';
  createdAt: string;
}

export interface AuthSession {
  token: string;
  email: string;
  role: string;
}
