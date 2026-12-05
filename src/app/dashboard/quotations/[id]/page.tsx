import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  Globe,
  Layers,
  Link2,
  Mail,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { QuotationDetailActions } from '@/components/dashboard/quotations/QuotationDetailActions';
import { requireAdmin } from '@/lib/auth';
import { getQuotationById } from '@/lib/data/inbox';
import { formatFullDateTime, formatRelativeTime } from '@/lib/time';
import { objectIdSchema } from '@/lib/validations/common';

export const metadata: Metadata = {
  title: 'Quotation Details',
};

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    notFound();
  }

  const quotation = await getQuotationById(validId.data);
  if (!quotation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/quotations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Quotations</span>
        </Link>

        <PageHeader
          title={quotation.fullName}
          description={`Received ${formatRelativeTime(quotation.createdAt)} (${formatFullDateTime(quotation.createdAt)})`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Client Metadata + Full Requirements */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-2xl border border-console-border bg-console-card/85 p-6">
            <h2 className="text-sm font-bold text-white border-b border-console-border pb-3.5 mb-5">
              Client &amp; Scope Summary
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="flex items-start gap-3">
                <User
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Full Name</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.fullName}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-400">Work Email</dt>
                  <dd className="font-semibold text-white mt-0.5 break-all">
                    {quotation.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">
                    Company / Organization
                  </dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.company || 'Not provided'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Phone / WhatsApp</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.phone || 'Not provided'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <Layers
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Service Required</dt>
                  <dd className="font-semibold text-blue-300 mt-0.5">
                    {quotation.service}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <DollarSign
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Investment Range</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.budget || 'Not specified'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Expected Timeline</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.timeline || 'Flexible / Not specified'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">
                    Preferred Contact Method
                  </dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.preferredContact || 'Email'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Client Timezone</dt>
                  <dd className="font-semibold text-white mt-0.5">
                    {quotation.timezone || 'Not detected'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <Link2
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-400">
                    Website / Reference Link
                  </dt>
                  <dd className="font-semibold text-white mt-0.5 break-all">
                    {quotation.referenceLink &&
                    quotation.referenceLink.startsWith('https://') ? (
                      <a
                        href={quotation.referenceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-blue-300 hover:text-blue-200 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xs"
                      >
                        <span>{quotation.referenceLink}</span>
                        <ExternalLink
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      quotation.referenceLink || 'Not provided'
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar
                  className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs text-slate-400">Source</dt>
                  <dd className="font-semibold text-slate-200 mt-0.5">
                    {quotation.source}
                    {quotation.isArchived ? ' • Archived' : ''}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Full Requirements Text (strictly plain text, whitespace preserved) */}
          <section className="rounded-2xl border border-console-border bg-console-card/85 p-6 space-y-3">
            <h2 className="text-sm font-bold text-white border-b border-console-border pb-3">
              Requirements &amp; Scope Details
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
              {quotation.details}
            </p>
          </section>
        </div>

        {/* Right: Actions & Internal Notes */}
        <div className="lg:col-span-4">
          <QuotationDetailActions quotation={quotation} />
        </div>
      </div>
    </div>
  );
}

