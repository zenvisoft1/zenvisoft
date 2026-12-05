import Link from 'next/link';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { Container } from '@/components/layout/Container';

export default function NotFound() {
  return (
    <section className="min-h-[75vh] flex items-center justify-center py-20 bg-white">
      <Container>
        <div className="max-w-lg mx-auto rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-10 sm:p-14 text-center flex flex-col items-center gap-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
            <Compass className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Error 404
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
              Page not found
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 w-full sm:w-auto">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-sm font-semibold hover:bg-[#092b6d] transition-colors w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Return Home</span>
            </Link>

            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full border border-zinc-300 bg-white text-zinc-800 hover:border-[#01163B] hover:text-[#01163B] text-sm font-semibold transition-colors w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            >
              <span>Explore Services</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
