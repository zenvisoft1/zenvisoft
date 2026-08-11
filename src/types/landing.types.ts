export interface LandingService {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: string;
  tags: string[];
  link?: string;
}

export interface LandingProject {
  id: string;
  title: string;
  category: 'All' | 'Mobile App' | 'Web App' | 'AI / ML' | 'SaaS';
  description: string;
  imageUrl: string;
  tags: string[];
  client?: string;
  slug?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  rating: number;
  avatarUrl: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  bio?: string;
  socials?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
}

export interface CareerPosition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  tags: string[];
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  iconName: string;
}

export interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  budget: string;
  details: string;
}
