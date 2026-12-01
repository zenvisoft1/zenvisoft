import { connectDB } from '@/lib/db';
import {
  DEFAULT_CAREERS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_TESTIMONIALS,
} from '@/lib/default-data';
import { Career } from '@/models/Career';
import { Contact } from '@/models/Contact';
import { Project } from '@/models/Project';
import { Review } from '@/models/Review';
import { Service } from '@/models/Service';
import { TeamMember } from '@/models/TeamMember';
import { Testimonial } from '@/models/Testimonial';

export interface ServiceItemDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  techs: string[];
  order: number;
}

export interface ProjectItemDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  tags: string[];
  liveUrl?: string;
  order: number;
}

export interface TeamMemberDTO {
  id: string;
  name: string;
  role: string;
  credential: string;
  imageUrl: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  email?: string;
  order: number;
}

export interface CareerDTO {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  tags: string[];
}

export interface TestimonialDTO {
  id: string;
  quote: string;
  author: string;
  role: string;
  avatarUrl: string;
  rating: number;
  order: number;
}

export interface ContactMessageDTO {
  id: string;
  name: string;
  email: string;
  company?: string;
  service: string;
  phone?: string;
  budget?: string;
  timeline?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export async function getPublicServices(): Promise<ServiceItemDTO[]> {
  try {
    await connectDB();
    const docs = await Service.find({ isPublished: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    if (docs.length > 0) {
      return docs.map((d) => ({
        id: String(d._id),
        slug: d.slug,
        title: d.title,
        description: d.shortDescription,
        imageUrl: d.cardImage?.url || d.hero?.image?.url || '',
        techs: (d.tools?.items ?? []).map((t) => t.name),
        order: d.order ?? 0,
      }));
    }
  } catch (error) {
    console.warn('[getPublicServices fallback]:', error);
  }

  return DEFAULT_SERVICES.map((s, idx) => ({
    id: s.slug || String(idx + 1),
    slug: s.slug,
    title: s.title,
    description: s.description,
    imageUrl: s.imageUrl,
    techs: s.techs,
    order: s.order,
  }));
}

export async function getPublicProjects(): Promise<ProjectItemDTO[]> {
  try {
    await connectDB();
    const docs = await Project.find({ isPublished: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    if (docs.length > 0) {
      return docs.map((d) => ({
        id: String(d._id),
        slug: d.slug,
        title: d.title,
        category: d.category,
        description: d.summary,
        imageUrl: d.thumbnail?.url || '',
        tags: d.techStack ?? [],
        liveUrl: d.liveUrl,
        order: d.order ?? 0,
      }));
    }
  } catch (error) {
    console.warn('[getPublicProjects fallback]:', error);
  }

  return DEFAULT_PROJECTS.map((p, idx) => ({
    id: p.slug || String(idx + 1),
    slug: p.slug,
    title: p.title,
    category: p.category,
    description: p.description,
    imageUrl: p.imageUrl,
    tags: p.tags,
    order: p.order,
  }));
}

export async function getPublicTeamMembers(): Promise<TeamMemberDTO[]> {
  try {
    await connectDB();
    const docs = await TeamMember.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    if (docs.length > 0) {
      return docs.map((d) => ({
        id: String(d._id),
        name: d.fullName,
        role: d.roleTitle,
        credential: d.specialtyTag || d.bio || '',
        imageUrl: d.photo?.url || '',
        linkedinUrl: d.socials?.linkedin,
        facebookUrl: d.socials?.facebook,
        email: undefined,
        order: d.order ?? 0,
      }));
    }
  } catch (error) {
    console.warn('[getPublicTeamMembers fallback]:', error);
  }

  return DEFAULT_TEAM_MEMBERS.map((m, idx) => ({
    id: String(idx + 1),
    name: m.name,
    role: m.role,
    credential: m.credential,
    imageUrl: m.imageUrl,
    linkedinUrl: m.linkedinUrl,
    facebookUrl: m.facebookUrl,
    email: m.email,
    order: m.order,
  }));
}

export async function getPublicCareers(): Promise<CareerDTO[]> {
  try {
    await connectDB();
    const docs = await Career.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (docs.length > 0) {
      return docs.map((d) => ({
        id: String(d._id),
        slug: d.slug,
        title: d.title,
        department: d.department,
        location: d.location,
        type: d.type,
        description: d.description ?? '',
        tags: d.tags ?? [],
      }));
    }
  } catch (error) {
    console.warn('[getPublicCareers fallback]:', error);
  }

  return DEFAULT_CAREERS.map((c, idx) => ({
    id: String(idx + 1),
    slug: c.slug,
    title: c.title,
    department: c.department,
    location: c.location,
    type: c.type,
    description: c.description,
    tags: c.tags,
  }));
}

export async function getPublicTestimonials(): Promise<TestimonialDTO[]> {
  try {
    await connectDB();
    const reviewDocs = await Review.find({ isVisible: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    if (reviewDocs.length > 0) {
      return reviewDocs.map((r) => ({
        id: String(r._id),
        quote: r.message,
        author: r.clientName,
        role: r.company ? `${r.clientRole}, ${r.company}` : r.clientRole,
        avatarUrl: r.avatar?.url || '',
        rating: r.rating ?? 5,
        order: r.order ?? 0,
      }));
    }

    const docs = await Testimonial.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    if (docs.length > 0) {
      return docs.map((d) => ({
        id: String(d._id),
        quote: d.quote,
        author: d.author,
        role: d.role,
        avatarUrl: d.avatarUrl,
        rating: d.rating ?? 5,
        order: d.order ?? 0,
      }));
    }
  } catch (error) {
    console.warn('[getPublicTestimonials fallback]:', error);
  }

  return DEFAULT_TESTIMONIALS.map((t, idx) => ({
    id: String(idx + 1),
    quote: t.quote,
    author: t.author,
    role: t.role,
    avatarUrl: t.avatarUrl,
    rating: t.rating,
    order: t.order,
  }));
}

/* ===========================
   RAW DB FETCHERS FOR ADMIN
=========================== */
export async function getAdminServices(): Promise<ServiceItemDTO[]> {
  await connectDB();
  const docs = await Service.find().sort({ order: 1, createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    description: d.shortDescription,
    imageUrl: d.cardImage?.url || d.hero?.image?.url || '',
    techs: (d.tools?.items ?? []).map((t) => t.name),
    order: d.order ?? 0,
  }));
}

export async function getAdminServiceById(id: string): Promise<ServiceItemDTO | null> {
  await connectDB();
  const d = await Service.findById(id).lean();
  if (!d) return null;
  return {
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    description: d.shortDescription,
    imageUrl: d.cardImage?.url || d.hero?.image?.url || '',
    techs: (d.tools?.items ?? []).map((t) => t.name),
    order: d.order ?? 0,
  };
}

export async function getAdminProjects(): Promise<ProjectItemDTO[]> {
  await connectDB();
  const docs = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    category: d.category,
    description: d.summary,
    imageUrl: d.thumbnail?.url || '',
    tags: d.techStack ?? [],
    liveUrl: d.liveUrl,
    order: d.order ?? 0,
  }));
}

export async function getAdminProjectById(id: string): Promise<ProjectItemDTO | null> {
  await connectDB();
  const d = await Project.findById(id).lean();
  if (!d) return null;
  return {
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    category: d.category,
    description: d.summary,
    imageUrl: d.thumbnail?.url || '',
    tags: d.techStack ?? [],
    liveUrl: d.liveUrl,
    order: d.order ?? 0,
  };
}

export async function getAdminTeamMembers(): Promise<TeamMemberDTO[]> {
  await connectDB();
  const docs = await TeamMember.find().sort({ order: 1, createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    name: d.fullName,
    role: d.roleTitle,
    credential: d.specialtyTag || d.bio || '',
    imageUrl: d.photo?.url || '',
    linkedinUrl: d.socials?.linkedin,
    facebookUrl: d.socials?.facebook,
    email: undefined,
    order: d.order ?? 0,
  }));
}

export async function getAdminCareers(): Promise<CareerDTO[]> {
  await connectDB();
  const docs = await Career.find().sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    department: d.department,
    location: d.location,
    type: d.type,
    description: d.description ?? '',
    tags: d.tags ?? [],
  }));
}

export async function getAdminTestimonials(): Promise<TestimonialDTO[]> {
  await connectDB();
  const docs = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    quote: d.quote,
    author: d.author,
    role: d.role,
    avatarUrl: d.avatarUrl,
    rating: d.rating ?? 5,
    order: d.order ?? 0,
  }));
}

export async function getAdminMessages(): Promise<ContactMessageDTO[]> {
  await connectDB();
  const docs = await Contact.find().sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    company: d.company,
    service: d.service,
    phone: d.phone,
    budget: d.budget,
    timeline: d.timeline,
    message: d.message,
    isRead: Boolean(d.isRead),
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
  }));
}

export async function getAdminDashboardStats() {
  await connectDB();
  const [
    servicesCount,
    projectsCount,
    teamCount,
    careersCount,
    testimonialsCount,
    messagesCount,
    unreadMessagesCount,
    recentMessages,
  ] = await Promise.all([
    Service.countDocuments(),
    Project.countDocuments(),
    TeamMember.countDocuments(),
    Career.countDocuments(),
    Testimonial.countDocuments(),
    Contact.countDocuments(),
    Contact.countDocuments({ isRead: false }),
    Contact.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return {
    servicesCount,
    projectsCount,
    teamCount,
    careersCount,
    testimonialsCount,
    messagesCount,
    unreadMessagesCount,
    recentMessages: recentMessages.map((d) => ({
      id: String(d._id),
      name: d.name,
      email: d.email,
      service: d.service,
      message: d.message,
      isRead: Boolean(d.isRead),
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
    })),
  };
}
