import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ITeamMember extends Document {
  name: string;
  role: string;
  credential: string;
  imageUrl: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  email?: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>({
  name: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  credential: { type: String, default: '', trim: true },
  imageUrl: { type: String, required: true, trim: true },
  linkedinUrl: { type: String, trim: true },
  facebookUrl: { type: String, trim: true },
  email: { type: String, trim: true },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);

export default TeamMember;

