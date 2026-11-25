import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Mail } from 'lucide-react';
import { FacebookIcon, LinkedinIcon } from '@/components/ui/SocialIcons';

interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  credential: string;
  imageUrl: string;
}

const TEAM_MEMBERS_LIST: TeamMemberItem[] = [
  {
    id: '1',
    name: '[VERIFY: Team Member 1 Name]',
    role: 'Head of Engineering',
    credential: '10+ yrs distributed cloud & SaaS architecture',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '2',
    name: '[VERIFY: Team Member 2 Name]',
    role: 'Lead Product Designer',
    credential: '8+ yrs design systems & complex workflow UX',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '3',
    name: '[VERIFY: Team Member 3 Name]',
    role: 'Senior Full-Stack Architect',
    credential: '7+ yrs Next.js, TypeScript & high-load backend',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '4',
    name: '[VERIFY: Team Member 4 Name]',
    role: 'Principal DevOps Engineer',
    credential: '6+ yrs automated CI/CD & Kubernetes reliability',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  },
];

export function TeamSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
            Our team
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Meet our team
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Senior engineers and designers who care about the details.
          </p>
        </div>

        {/* 4 Portrait Team Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEAM_MEMBERS_LIST.map((member) => (
            <div
              key={member.id}
              className="relative h-[440px] rounded-3xl overflow-hidden shadow-sm border border-zinc-200/60 group"
            >
              {/* Background Full Photo */}
              <img
                src={member.imageUrl}
                alt={member.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Dark Gradient Overlay & Bottom Info */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-lg font-bold text-white leading-tight">{member.name}</h3>
                <p className="text-xs text-blue-300 font-medium mt-0.5 mb-1">{member.role}</p>
                <p className="text-[11px] text-zinc-400 font-normal leading-snug mb-4">{member.credential}</p>

                {/* Circular Social Buttons */}
                <div className="flex items-center gap-2.5">
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors"
                    aria-label="Facebook"
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors font-bold text-xs"
                    aria-label="LinkedIn"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors"
                    aria-label="Email"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
