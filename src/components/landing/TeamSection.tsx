import React from 'react';
import Image from 'next/image';
import { Mail, Users } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { FacebookIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { getPublicTeamMembers } from '@/lib/queries';
import { isNextOptimizableImage } from '@/lib/service-icons';

export async function TeamSection() {
  const members = await getPublicTeamMembers();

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
          {members.map((member) => (
            <div
              key={member.id}
              className="relative h-[440px] rounded-3xl overflow-hidden shadow-sm border border-zinc-200/60 group bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700"
            >
              {/* Background Full Photo */}
              {member.imageUrl ? (
                <Image
                  src={member.imageUrl}
                  alt={member.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  unoptimized={!isNextOptimizableImage(member.imageUrl)}
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-blue-200/50">
                  <Users className="w-16 h-16" aria-hidden="true" />
                </div>
              )}

              {/* Dark Gradient Overlay & Bottom Info */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-lg font-bold text-white leading-tight">{member.name}</h3>
                <p className="text-xs text-blue-300 font-medium mt-0.5 mb-1">{member.role}</p>
                {member.credential && (
                  <p className="text-[11px] text-zinc-400 font-normal leading-snug mb-4">
                    {member.credential}
                  </p>
                )}

                {/* Circular Social Buttons */}
                <div className="flex items-center gap-2.5">
                  <a
                    href={member.facebookUrl || 'https://web.facebook.com/zenvisoft'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors"
                    aria-label={`${member.name} Facebook`}
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={member.linkedinUrl || 'https://www.linkedin.com/company/zenvi-soft/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors font-bold text-xs"
                    aria-label={`${member.name} LinkedIn`}
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                  <a
                    href={member.email ? `mailto:${member.email}` : 'mailto:hello@zenvisoft.com'}
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#01163B] transition-colors"
                    aria-label={`Email ${member.name}`}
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
