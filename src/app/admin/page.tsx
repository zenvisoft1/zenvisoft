import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  FolderKanban,
  Layers,
  Mail,
  MessageSquareQuote,
  Users,
} from 'lucide-react';
import { SeedDatabaseButton } from '@/components/admin/AdminActionForms';
import { getAdminDashboardStats } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const cards = [
    {
      label: 'Unread Inquiries',
      value: `${stats.unreadMessagesCount} / ${stats.messagesCount}`,
      href: '/admin/messages',
      icon: Mail,
    },
    {
      label: 'Services',
      value: stats.servicesCount,
      href: '/admin/services',
      icon: Layers,
    },
    {
      label: 'Case Studies',
      value: stats.projectsCount,
      href: '/admin/projects',
      icon: FolderKanban,
    },
    {
      label: 'Team Members',
      value: stats.teamCount,
      href: '/admin/team-members',
      icon: Users,
    },
    {
      label: 'Open Careers',
      value: stats.careersCount,
      href: '/admin/careers',
      icon: Briefcase,
    },
    {
      label: 'Testimonials',
      value: stats.testimonialsCount,
      href: '/admin/settings',
      icon: MessageSquareQuote,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage Zenvisoft website content and client inquiries via Server Actions.
          </p>
        </div>
        <SeedDatabaseButton />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex items-center justify-between hover:border-[#01163B]/40 hover:shadow-md transition-all group"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {card.label}
                </p>
                <p className="text-2xl font-extrabold text-[#01163B] mt-1">
                  {card.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center group-hover:bg-[#01163B] group-hover:text-white transition-colors">
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Contact Messages */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-zinc-900">Recent Inquiries</h2>
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#01163B] hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.recentMessages.length === 0 ? (
          <p className="text-sm text-zinc-500 py-6 text-center">
            No contact inquiries submitted yet.
          </p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {stats.recentMessages.map((msg) => (
              <div
                key={msg.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-900">
                      {msg.name}
                    </span>
                    <span className="text-xs text-zinc-400">{msg.email}</span>
                    {!msg.isRead && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#01163B]">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-600 line-clamp-1 mt-0.5">
                    <strong className="text-zinc-700">{msg.service}:</strong>{' '}
                    {msg.message}
                  </p>
                </div>
                <span className="text-xs text-zinc-400 shrink-0">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
