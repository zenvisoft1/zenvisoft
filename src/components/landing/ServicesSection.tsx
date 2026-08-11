import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { ArrowRight } from 'lucide-react';

const SERVICES_LIST = [
  {
    id: 'ux-ui',
    title: 'Ux-Ui Design',
    description: 'Crafting intuitive digital journeys that turn users into loyal advocates through research-driven, high-fidelity design.',
    imageUrl: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=400&q=80',
    techs: ['Figma', 'Adobe XD', 'Sketch', 'InVision'],
  },
  {
    id: 'mobile-app',
    title: 'Mobile app development',
    description: 'Building powerful, native-feel applications for iOS and Android that deliver seamless performance on every screen.',
    imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=400&q=80',
    techs: ['Flutter', 'React Native', 'Swift', 'Kotlin', 'Firebase'],
  },
  {
    id: 'web-dev',
    title: 'Web development',
    description: 'Engineering lightning-fast, SEO-optimized, and scalable web experiences using the most stable modern frameworks.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80',
    techs: ['Next.js', 'React', 'Tailwind', 'TypeScript'],
  },
  {
    id: 'saas',
    title: 'SAAS',
    description: 'Scaling your vision with robust multi-tenant architectures, secure payment integrations, and data-driven user dashboards.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80',
    techs: ['Node.js', 'Spring', 'Stripe', 'PostgreSQL', 'GraphQL'],
  },
  {
    id: 'devops',
    title: 'DevOps/Cloud',
    description: 'Streamlining your deployment pipeline with automated CI/CD workflows and secure, elastic cloud infrastructure.',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
    techs: ['AWS', 'Vercel', 'Docker', 'GitHub', 'Terraform'],
  },
];

export function ServicesSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column - Heading & Subtitle */}
          <div className="lg:col-span-5 flex flex-col gap-6 sticky top-28">
            <Badge variant="outline" className="w-fit border-purple-500 text-purple-600">
              Our services
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Expert solutions for every digital touchpoint.
            </h2>

            <p className="text-base text-zinc-600 font-normal leading-relaxed">
              Whether it's a high-converting landing page or a complex SaaS ecosystem, we have the tools to build it right.
            </p>
          </div>

          {/* Right Column - Service Cards List */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {SERVICES_LIST.map((service) => (
              <div
                key={service.id}
                className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 hover:shadow-md transition-all duration-300"
              >
                {/* Image Preview Thumbnail */}
                <div className="w-full sm:w-36 h-32 rounded-2xl overflow-hidden shrink-0 bg-zinc-200">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content Details */}
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="text-xl font-bold text-zinc-900">{service.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{service.description}</p>

                  {/* Tech badges */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {service.techs.map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-zinc-700 border border-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* See Details Action Button */}
                <div className="shrink-0 w-full sm:w-auto flex justify-end">
                  <Link
                    href={`/services#${service.id}`}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-semibold text-zinc-800 border border-zinc-300 bg-white hover:bg-purple-50 hover:border-purple-300 hover:text-purple-600 transition-all"
                  >
                    See details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
