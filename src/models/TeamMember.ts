import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';
import { applyCleanSerialization, ImageAssetSchema } from './_shared';

export interface ITeamSocials {
  github?: string;
  linkedin?: string;
  facebook?: string;
}

export interface ITeamPortfolioHighlight {
  company: string;
  summary: string;
  url?: string;
}

export interface ITeamExperienceStat {
  skill: string;
  years: string;
}

export interface ITeamWorkExperience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
  technologies: string[];
}

export interface ITeamProjectHistory {
  title: string;
  role?: string;
  period?: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface ITeamEducation {
  degree: string;
  institution: string;
  period: string;
  description?: string;
}

export interface ITeamSkillGroup {
  category: string;
  items: string[];
}

export interface ITeamMember {
  fullName: string;
  slug?: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photo: ImageAsset;
  bio: string;
  fullBio?: string;
  location?: string;
  memberSince?: string;
  isVerified?: boolean;
  verifiedLabel?: string;
  isAvailable?: boolean;
  availabilityText?: string;
  expertise?: string[];
  portfolioHighlights?: ITeamPortfolioHighlight[];
  experienceStats?: ITeamExperienceStat[];
  workExperience?: ITeamWorkExperience[];
  projectHistory?: ITeamProjectHistory[];
  education?: ITeamEducation[];
  skills?: ITeamSkillGroup[];
  socials: ITeamSocials;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITeamMemberDocument extends ITeamMember, Document {
  id: string;
}

const TeamSocialsSchema = new Schema<ITeamSocials>(
  {
    github: { type: String, default: '', trim: true },
    linkedin: { type: String, default: '', trim: true },
    facebook: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const PortfolioHighlightSchema = new Schema<ITeamPortfolioHighlight>(
  {
    company: { type: String, required: true, trim: true, maxlength: 140 },
    summary: { type: String, default: '', trim: true, maxlength: 400 },
    url: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { _id: false }
);

const ExperienceStatSchema = new Schema<ITeamExperienceStat>(
  {
    skill: { type: String, required: true, trim: true, maxlength: 80 },
    years: { type: String, required: true, trim: true, maxlength: 40 },
  },
  { _id: false }
);

const WorkExperienceSchema = new Schema<ITeamWorkExperience>(
  {
    role: { type: String, required: true, trim: true, maxlength: 140 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    period: { type: String, required: true, trim: true, maxlength: 80 },
    highlights: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
  },
  { _id: false }
);

const ProjectHistorySchema = new Schema<ITeamProjectHistory>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, default: '', trim: true, maxlength: 120 },
    period: { type: String, default: '', trim: true, maxlength: 80 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    technologies: { type: [String], default: [] },
    url: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { _id: false }
);

const EducationSchema = new Schema<ITeamEducation>(
  {
    degree: { type: String, required: true, trim: true, maxlength: 180 },
    institution: { type: String, required: true, trim: true, maxlength: 180 },
    period: { type: String, default: '', trim: true, maxlength: 80 },
    description: { type: String, default: '', trim: true, maxlength: 600 },
  },
  { _id: false }
);

const SkillGroupSchema = new Schema<ITeamSkillGroup>(
  {
    category: { type: String, required: true, trim: true, maxlength: 100 },
    items: { type: [String], default: [] },
  },
  { _id: false }
);

const TeamMemberSchema = new Schema<ITeamMemberDocument>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, trim: true, lowercase: true, maxlength: 140 },
    roleTitle: { type: String, required: true, trim: true, maxlength: 140 },
    department: {
      type: String,
      enum: ['Leadership', 'Development', 'Design', 'Marketing'],
      default: 'Development',
      required: true,
    },
    specialtyTag: { type: String, default: '', trim: true, maxlength: 120 },
    initials: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 3,
    },
    avatarTheme: {
      type: String,
      enum: ['lime', 'teal', 'sand', 'violet'],
      default: 'teal',
    },
    photo: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    bio: { type: String, default: '', trim: true, maxlength: 400 },
    fullBio: { type: String, default: '', trim: true, maxlength: 2500 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    memberSince: { type: String, default: '', trim: true, maxlength: 60 },
    isVerified: { type: Boolean, default: true },
    verifiedLabel: { type: String, default: '', trim: true, maxlength: 120 },
    isAvailable: { type: Boolean, default: true },
    availabilityText: { type: String, default: '', trim: true, maxlength: 160 },
    expertise: { type: [String], default: [] },
    portfolioHighlights: { type: [PortfolioHighlightSchema], default: [] },
    experienceStats: { type: [ExperienceStatSchema], default: [] },
    workExperience: { type: [WorkExperienceSchema], default: [] },
    projectHistory: { type: [ProjectHistorySchema], default: [] },
    education: { type: [EducationSchema], default: [] },
    skills: { type: [SkillGroupSchema], default: [] },
    socials: { type: TeamSocialsSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TeamMemberSchema.index({ slug: 1 }, { unique: true, sparse: true });
TeamMemberSchema.index({ isVisible: 1, order: 1 });
TeamMemberSchema.index({ department: 1, order: 1 });

applyCleanSerialization(TeamMemberSchema);

export const TeamMember: Model<ITeamMemberDocument> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMemberDocument>('TeamMember', TeamMemberSchema);

export default TeamMember;
