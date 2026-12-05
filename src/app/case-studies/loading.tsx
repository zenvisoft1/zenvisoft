import React from 'react';
import { Container } from '@/components/layout/Container';

export default function CaseStudiesLoading() {
  return (
    <div className="flex flex-col w-full bg-white animate-pulse">
      <section className="pt-12 pb-14 sm:pt-16 sm:pb-16 border-b border-zinc-200/60 bg-slate-50/70">
        <Container>
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-5">
            <div className="h-7 w-32 rounded-full bg-slate-200" />
            <div className="h-12 w-3/4 rounded-2xl bg-slate-200" />
            <div className="h-5 w-2/3 rounded-xl bg-slate-200" />
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex justify-center gap-2 mb-10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 w-24 rounded-full bg-slate-200" />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-zinc-200/80 bg-[#f8f8f9] p-4 space-y-5"
              >
                <div className="h-56 w-full rounded-2xl bg-slate-200" />
                <div className="px-2 space-y-3">
                  <div className="h-6 w-3/4 rounded-lg bg-slate-200" />
                  <div className="h-4 w-full rounded-lg bg-slate-200" />
                  <div className="h-4 w-5/6 rounded-lg bg-slate-200" />
                  <div className="flex gap-2 pt-2">
                    <div className="h-6 w-20 rounded-full bg-slate-200" />
                    <div className="h-6 w-20 rounded-full bg-slate-200" />
                  </div>
                </div>
                <div className="h-10 w-full rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}

