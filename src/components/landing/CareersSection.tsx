import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { MapPin, Briefcase, Clock, ArrowUpRight } from 'lucide-react';
import { CareerPosition } from '@/types/landing.types';

const CAREERS: CareerPosition[] = [
  {
    id: '1',
    title: 'Senior Full-Stack Engineer',
    department: 'Engineering',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    tags: ['Next.js', 'Node.js', 'TypeScript', 'PostgreSQL']
  },
  {
    id: '2',
    title: 'Lead UI/UX Product Designer',
    department: 'Design',
    location: 'Remote (US / Europe)',
    type: 'Full-time',
    tags: ['Figma', 'Design Systems', 'Prototyping', 'UX Research']
  },
  {
    id: '3',
    title: 'Senior Cloud & DevOps Architect',
    department: 'Infrastructure',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    tags: ['AWS', 'Kubernetes', 'Docker', 'CI/CD']
  },
  {
    id: '4',
    title: 'Mobile App Lead (React Native)',
    department: 'Engineering',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    tags: ['React Native', 'iOS', 'Android', 'Redux']
  },
  {
    id: '5',
    title: 'AI & Data Solutions Specialist',
    department: 'AI Lab',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    tags: ['Python', 'OpenAI', 'LangChain', 'VectorDB']
  },
  {
    id: '6',
    title: 'QA Automation Lead',
    department: 'Quality Assurance',
    location: 'Remote (Worldwide)',
    type: 'Full-time',
    tags: ['Playwright', 'Cypress', 'Jest', 'CI/CD']
  }
];

export function CareersSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <Container>
        <SectionHeader
          badge="Careers"
          title="Join our growing"
          gradientText="global team."
          subtitle="Work on high-impact projects alongside world-class engineers. We offer remote work flexibility, competitive compensation, and continuous learning."
        />

        {/* Position Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
          {CAREERS.map((position) => (
            <div
              key={position.id}
              className="bg-white border border-zinc-200/80 rounded-3xl p-6 shadow-sm hover:shadow-lg hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Department & Type */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200/50">
                    {position.department}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-zinc-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{position.type}</span>
                  </div>
                </div>

                {/* Role Title */}
                <h3 className="text-lg font-bold text-zinc-900 group-hover:text-purple-600 transition-colors mb-2">
                  {position.title}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6">
                  <MapPin className="w-3.5 h-3.5 text-purple-500" />
                  <span>{position.location}</span>
                </div>
              </div>

              {/* Tags & Action Button */}
              <div className="pt-4 border-t border-zinc-100">
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {position.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link href="/careers">
                  <Button fullWidth variant="outline" size="sm">
                    <span>Apply for role</span>
                    <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
