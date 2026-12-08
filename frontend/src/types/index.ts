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

export interface Reel {
  id: string;
  title: string;
  description: string;
  category: string;
  thumbnailUrl: string;
  instagramUrl: string | null;
  views: number | null;
  publishedAt: string | null;
  featured: boolean;
  createdAt?: string;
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
