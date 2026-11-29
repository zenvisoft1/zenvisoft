'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { connectDB } from '@/lib/db';
import {
  DEFAULT_CAREERS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_TESTIMONIALS,
} from '@/lib/default-data';
import { slugify } from '@/lib/utils';
import { Career } from '@/models/Career';
import { Contact } from '@/models/Contact';
import { Project } from '@/models/Project';
import { Service } from '@/models/Service';
import { TeamMember } from '@/models/TeamMember';
import { Testimonial } from '@/models/Testimonial';

export interface ActionResult {
  success: boolean;
  message: string;
}

function parseCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function revalidateAll() {
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/projects');
  revalidatePath('/careers');
  revalidatePath('/about');
  revalidatePath('/admin');
}

/* ===========================
   SEED DEFAULT DATA
=========================== */
export async function seedDefaultDataAction(): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    const [servicesCount, projectsCount, teamCount, careersCount, testimonialsCount] =
      await Promise.all([
        Service.countDocuments(),
        Project.countDocuments(),
        TeamMember.countDocuments(),
        Career.countDocuments(),
        Testimonial.countDocuments(),
      ]);

    const seeded: string[] = [];

    if (servicesCount === 0) {
      await Service.insertMany(DEFAULT_SERVICES);
      seeded.push('Services');
    }
    if (projectsCount === 0) {
      await Project.insertMany(DEFAULT_PROJECTS);
      seeded.push('Case Studies');
    }
    if (teamCount === 0) {
      await TeamMember.insertMany(DEFAULT_TEAM_MEMBERS);
      seeded.push('Team Members');
    }
    if (careersCount === 0) {
      await Career.insertMany(DEFAULT_CAREERS);
      seeded.push('Careers');
    }
    if (testimonialsCount === 0) {
      await Testimonial.insertMany(DEFAULT_TESTIMONIALS);
      seeded.push('Testimonials');
    }

    revalidateAll();

    if (seeded.length === 0) {
      return {
        success: true,
        message: 'All collections already contain data — nothing needed seeding.',
      };
    }

    return {
      success: true,
      message: `Seeded default data for: ${seeded.join(', ')}.`,
    };
  } catch (error) {
    console.error('[Seed Error]:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to seed database.',
    };
  }
}

/* ===========================
   SERVICES CRUD
=========================== */
const serviceSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, 'Title is required.'),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(10, 'Description is required.'),
  imageUrl: z.string().trim().url('Please provide a valid image URL.'),
  techs: z.string().optional(),
  order: z.coerce.number().default(0),
});

export async function saveServiceAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = serviceSchema.safeParse({
      id: String(formData.get('id') ?? '').trim() || undefined,
      title: String(formData.get('title') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      description: String(formData.get('description') ?? ''),
      imageUrl: String(formData.get('imageUrl') ?? ''),
      techs: String(formData.get('techs') ?? ''),
      order: formData.get('order') || 0,
    });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid service data.',
      };
    }

    await connectDB();
    const { id, title, description, imageUrl, techs, order } = parsed.data;
    const slug = slugify(parsed.data.slug || title);
    const payload = {
      title,
      slug,
      description,
      imageUrl,
      techs: parseCsvList(techs || ''),
      order,
      isActive: true,
    };

    if (id) {
      await Service.findByIdAndUpdate(id, payload, { new: true });
    } else {
      await Service.create(payload);
    }

    revalidateAll();
    revalidatePath('/admin/services');
    return {
      success: true,
      message: id ? 'Service updated successfully.' : 'Service created successfully.',
    };
  } catch (error) {
    console.error('[Save Service Error]:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to save service.',
    };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Service.findByIdAndDelete(id);
    revalidateAll();
    revalidatePath('/admin/services');
    return { success: true, message: 'Service deleted.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete service.',
    };
  }
}

/* ===========================
   PROJECTS CRUD
=========================== */
const projectSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, 'Case study title is required.'),
  slug: z.string().trim().optional(),
  category: z.string().trim().default('SaaS'),
  description: z.string().trim().min(10, 'Description is required.'),
  imageUrl: z.string().trim().url('Please provide a valid image URL.'),
  tags: z.string().optional(),
  liveUrl: z.string().trim().optional(),
  order: z.coerce.number().default(0),
});

export async function saveProjectAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = projectSchema.safeParse({
      id: String(formData.get('id') ?? '').trim() || undefined,
      title: String(formData.get('title') ?? ''),
      slug: String(formData.get('slug') ?? ''),
      category: String(formData.get('category') ?? 'SaaS'),
      description: String(formData.get('description') ?? ''),
      imageUrl: String(formData.get('imageUrl') ?? ''),
      tags: String(formData.get('tags') ?? ''),
      liveUrl: String(formData.get('liveUrl') ?? ''),
      order: formData.get('order') || 0,
    });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid case study data.',
      };
    }

    await connectDB();
    const { id, title, category, description, imageUrl, tags, liveUrl, order } = parsed.data;
    const slug = slugify(parsed.data.slug || title);
    const payload = {
      title,
      slug,
      category,
      description,
      imageUrl,
      tags: parseCsvList(tags || ''),
      liveUrl: liveUrl || undefined,
      featured: true,
      order,
    };

    if (id) {
      await Project.findByIdAndUpdate(id, payload, { new: true });
    } else {
      await Project.create(payload);
    }

    revalidateAll();
    revalidatePath('/admin/projects');
    return {
      success: true,
      message: id ? 'Case study updated successfully.' : 'Case study added successfully.',
    };
  } catch (error) {
    console.error('[Save Project Error]:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to save case study.',
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Project.findByIdAndDelete(id);
    revalidateAll();
    revalidatePath('/admin/projects');
    return { success: true, message: 'Case study deleted.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete case study.',
    };
  }
}

/* ===========================
   TEAM MEMBERS CRUD
=========================== */
const teamSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, 'Member name is required.'),
  role: z.string().trim().min(2, 'Role is required.'),
  credential: z.string().trim().optional(),
  imageUrl: z.string().trim().url('Please provide a valid photo URL.'),
  linkedinUrl: z.string().trim().optional(),
  facebookUrl: z.string().trim().optional(),
  email: z.string().trim().optional(),
  order: z.coerce.number().default(0),
});

export async function saveTeamMemberAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = teamSchema.safeParse({
      id: String(formData.get('id') ?? '').trim() || undefined,
      name: String(formData.get('name') ?? ''),
      role: String(formData.get('role') ?? ''),
      credential: String(formData.get('credential') ?? ''),
      imageUrl: String(formData.get('imageUrl') ?? ''),
      linkedinUrl: String(formData.get('linkedinUrl') ?? ''),
      facebookUrl: String(formData.get('facebookUrl') ?? ''),
      email: String(formData.get('email') ?? ''),
      order: formData.get('order') || 0,
    });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid team member data.',
      };
    }

    await connectDB();
    const { id, ...rest } = parsed.data;
    const payload = {
      ...rest,
      credential: rest.credential || '',
      isActive: true,
    };

    if (id) {
      await TeamMember.findByIdAndUpdate(id, payload, { new: true });
    } else {
      await TeamMember.create(payload);
    }

    revalidateAll();
    revalidatePath('/admin/team-members');
    return {
      success: true,
      message: id ? 'Team member updated.' : 'Team member added.',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to save team member.',
    };
  }
}

export async function deleteTeamMemberAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await TeamMember.findByIdAndDelete(id);
    revalidateAll();
    revalidatePath('/admin/team-members');
    return { success: true, message: 'Team member removed.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete team member.',
    };
  }
}

/* ===========================
   CAREERS CRUD
=========================== */
const careerSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, 'Job title is required.'),
  department: z.string().trim().min(2, 'Department is required.'),
  location: z.string().trim().min(2, 'Location is required.'),
  type: z.string().trim().default('Full-time'),
  description: z.string().trim().optional(),
  tags: z.string().optional(),
});

export async function saveCareerAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = careerSchema.safeParse({
      id: String(formData.get('id') ?? '').trim() || undefined,
      title: String(formData.get('title') ?? ''),
      department: String(formData.get('department') ?? ''),
      location: String(formData.get('location') ?? ''),
      type: String(formData.get('type') ?? 'Full-time'),
      description: String(formData.get('description') ?? ''),
      tags: String(formData.get('tags') ?? ''),
    });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid career data.',
      };
    }

    await connectDB();
    const { id, title, department, location, type, description, tags } = parsed.data;
    const payload = {
      title,
      slug: slugify(title),
      department,
      location,
      type,
      description: description || '',
      tags: parseCsvList(tags || ''),
      isActive: true,
    };

    if (id) {
      await Career.findByIdAndUpdate(id, payload, { new: true });
    } else {
      await Career.create(payload);
    }

    revalidateAll();
    revalidatePath('/admin/careers');
    return {
      success: true,
      message: id ? 'Job posting updated.' : 'Job posting added.',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to save career.',
    };
  }
}

export async function deleteCareerAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Career.findByIdAndDelete(id);
    revalidateAll();
    revalidatePath('/admin/careers');
    return { success: true, message: 'Job posting removed.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete career.',
    };
  }
}

/* ===========================
   TESTIMONIALS CRUD
=========================== */
const testimonialSchema = z.object({
  id: z.string().optional(),
  quote: z.string().trim().min(10, 'Quote must be at least 10 characters.'),
  author: z.string().trim().min(2, 'Author name is required.'),
  role: z.string().trim().min(2, 'Role & company are required.'),
  avatarUrl: z.string().trim().url('Please provide a valid avatar URL.'),
  rating: z.coerce.number().min(1).max(5).default(5),
  order: z.coerce.number().default(0),
});

export async function saveTestimonialAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = testimonialSchema.safeParse({
      id: String(formData.get('id') ?? '').trim() || undefined,
      quote: String(formData.get('quote') ?? ''),
      author: String(formData.get('author') ?? ''),
      role: String(formData.get('role') ?? ''),
      avatarUrl: String(formData.get('avatarUrl') ?? ''),
      rating: formData.get('rating') || 5,
      order: formData.get('order') || 0,
    });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid testimonial data.',
      };
    }

    await connectDB();
    const { id, ...rest } = parsed.data;
    if (id) {
      await Testimonial.findByIdAndUpdate(id, { ...rest, isActive: true }, { new: true });
    } else {
      await Testimonial.create({ ...rest, isActive: true });
    }

    revalidateAll();
    revalidatePath('/admin/settings');
    return {
      success: true,
      message: id ? 'Testimonial updated.' : 'Testimonial added.',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to save testimonial.',
    };
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Testimonial.findByIdAndDelete(id);
    revalidateAll();
    revalidatePath('/admin/settings');
    return { success: true, message: 'Testimonial deleted.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete testimonial.',
    };
  }
}

/* ===========================
   CONTACT MESSAGES MANAGEMENT
=========================== */
export async function toggleMessageReadAction(
  id: string,
  isRead: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Contact.findByIdAndUpdate(id, { isRead });
    revalidatePath('/admin');
    revalidatePath('/admin/messages');
    return {
      success: true,
      message: isRead ? 'Marked as read.' : 'Marked as unread.',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to update message.',
    };
  }
}

export async function deleteMessageAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Contact.findByIdAndDelete(id);
    revalidatePath('/admin');
    revalidatePath('/admin/messages');
    return { success: true, message: 'Message deleted.' };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete message.',
    };
  }
}

