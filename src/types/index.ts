export interface ImageAsset {
  url: string;
  publicId: string;
}

export interface SeoMeta {
  title?: string;
  description?: string;
}

export type UserRole = 'admin' | 'editor';

export type TeamDepartment =
  | 'Leadership'
  | 'Development'
  | 'Design'
  | 'Marketing';

export type AvatarTheme = 'lime' | 'teal' | 'sand' | 'violet';

export type ReviewSource =
  | 'direct'
  | 'upwork'
  | 'fiverr'
  | 'clutch'
  | 'linkedin'
  | 'other';

export type QuotationStatus =
  | 'new'
  | 'contacted'
  | 'in_discussion'
  | 'won'
  | 'lost';

export type { IUser, IUserDocument } from '@/models/User';
export type {
  IService,
  IServiceDocument,
  IServiceHero,
  IServiceOffering,
  IServiceProcess,
  IServiceProcessStep,
  IServiceWhyChoose,
  IServiceWhyChooseItem,
  IServiceTools,
  IServiceToolItem,
  IServiceCta,
} from '@/models/Service';
export type {
  IProject,
  IProjectDocument,
  IProjectResult,
} from '@/models/Project';
export type {
  ITeamMember,
  ITeamMemberDocument,
  ITeamSocials,
} from '@/models/TeamMember';
export type { IReview, IReviewDocument } from '@/models/Review';
export type { IQuotation, IQuotationDocument } from '@/models/Quotation';
export type { IMessage, IMessageDocument } from '@/models/Message';
export type {
  ISiteSettings,
  ISiteSettingsDocument,
  ISiteSocials,
  ISiteStats,
} from '@/models/SiteSettings';
