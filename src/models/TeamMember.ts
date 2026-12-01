import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';
import { applyCleanSerialization, ImageAssetSchema } from './_shared';

export interface ITeamSocials {
  github?: string;
  linkedin?: string;
  facebook?: string;
}

export interface ITeamMember {
  fullName: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photo: ImageAsset;
  bio: string;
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

const TeamMemberSchema = new Schema<ITeamMemberDocument>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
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
    bio: { type: String, default: '', trim: true, maxlength: 1000 },
    socials: { type: TeamSocialsSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TeamMemberSchema.index({ isVisible: 1, order: 1 });
TeamMemberSchema.index({ department: 1, order: 1 });

applyCleanSerialization(TeamMemberSchema);

export const TeamMember: Model<ITeamMemberDocument> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMemberDocument>('TeamMember', TeamMemberSchema);

export default TeamMember;
