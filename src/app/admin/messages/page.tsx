import React from 'react';
import { MessageRowActions } from '@/components/admin/AdminActionForms';
import { getAdminMessages } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900">
          Client Inquiries ({messages.length})
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Messages submitted through the Zenvisoft contact form.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No messages received yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-white border rounded-2xl p-6 flex flex-col gap-4 ${
                msg.isRead
                  ? 'border-zinc-200/80'
                  : 'border-[#01163B]/40 ring-1 ring-[#01163B]/10'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-zinc-900">
                      {msg.name}
                    </h2>
                    {!msg.isRead && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#01163B] text-white">
                        UNREAD
                      </span>
                    )}
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                      {msg.service}
                    </span>
                    {msg.budget && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        {msg.budget}
                      </span>
                    )}
                    {msg.timeline && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#01163B] border border-blue-200/60">
                        {msg.timeline}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mt-1">
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-[#01163B] font-medium hover:underline"
                    >
                      {msg.email}
                    </a>
                    {msg.company && <span>• {msg.company}</span>}
                    {msg.phone && <span>• {msg.phone}</span>}
                    <span>• {new Date(msg.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <MessageRowActions id={msg.id} isRead={msg.isRead} />
              </div>

              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4 text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">
                {msg.message}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
