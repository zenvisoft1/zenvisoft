import React from 'react';
import { Container } from '@/components/layout/Container';

export default function CaseStudyDetailLoading() {
  return (
    <div className="flex flex-col w-full bg-white animate-pulse">
      <section className="pt-8 pb-14 sm:pt-12 sm:pb-16 border-b border-zinc-200/70 bg-slate-50/70">
        <Container>
          <div className="h-5 w-32 rounded-lg bg-slate-200 mb-7" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="h-7 w-28 rounded-full bg-slate-200" />
              <div className="h-12 w-5/6 rounded-2xl bg-slate-200" />
              <div className="h-5 w-full rounded-xl bg-slate-200" />
              <div className="h-5 w-3/4 rounded-xl bg-slate-200" />
              <div className="h-11 w-44 rounded-full bg-slate-200" />
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[4/3] w-full rounded-3xl bg-slate-200" />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-16 rounded bg-slate-200" />
                <div className="h-4 w-24 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="max-w-4xl mx-auto space-y-10">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-zinc-200/80 bg-slate-50/70 p-8 space-y-4"
              >
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="h-8 w-1/2 rounded-xl bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-200" />
                <div className="h-4 w-11/12 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}

