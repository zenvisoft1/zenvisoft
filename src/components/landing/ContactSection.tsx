'use client';

import React, { useState } from 'react';
import { Container } from '@/components/layout/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Mail, Phone, Clock, Send, CheckCircle, ShieldCheck } from 'lucide-react';

export function ContactSection() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    budget: '$25k - $50k',
    details: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API request delay
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        budget: '$25k - $50k',
        details: ''
      });
    }, 1000);
  };

  return (
    <section id="contact" className="py-24 bg-zinc-50 relative">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column Text Info */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <SectionHeader
              align="left"
              badge="Get in touch"
              title="Tell us what you're"
              gradientText="building."
              subtitle="Share a few details and we'll reply within 24 hours with a scoped plan and estimate."
            />

            {/* Direct Contact Cards */}
            <div className="flex flex-col gap-4 mt-2">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-zinc-400 font-medium">Email us</span>
                  <p className="text-sm font-bold text-zinc-900">hello@zenvisoft.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-zinc-400 font-medium">Call us</span>
                  <p className="text-sm font-bold text-zinc-900">+1 (800) 555-ZENVI</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-zinc-400 font-medium">Response time: within 24 hours</span>
                  <p className="text-sm font-bold text-zinc-900">Guaranteed within 24 hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Form */}
          <div className="lg:col-span-7 bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-10 shadow-xl relative">
            {isSubmitted ? (
              <div className="py-16 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-200">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900">Thank you!</h3>
                <p className="text-sm text-zinc-600 max-w-md">
                  Your project inquiry has been received. Our engineering lead will review your request and reach out shortly.
                </p>
                <Button variant="outline" size="sm" onClick={() => setIsSubmitted(false)} className="mt-4">
                  Send another inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <h3 className="text-xl font-bold text-zinc-900">
                  Send us a project message
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-700">
                      Full Name <span className="text-[#01163B]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="John Doe"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-700">
                      Email Address <span className="text-[#01163B]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@company.com"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Phone */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
                    />
                  </div>

                  {/* Project Budget */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-zinc-700">
                      Project Budget
                    </label>
                    <select
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
                    >
                      <option value="$10k - $25k">$10k - $25k</option>
                      <option value="$25k - $50k">$25k - $50k</option>
                      <option value="$50k - $100k">$50k - $100k</option>
                      <option value="$100k+">$100k+</option>
                    </select>
                  </div>
                </div>

                {/* Project Details */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-zinc-700">
                    Project Details <span className="text-[#01163B]">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder="Tell us about your project goals, scope, timeline, and tech preferences..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20 resize-none"
                  />
                </div>

                {/* Submit Button */}
                <Button type="submit" variant="gradient" size="lg" disabled={isSubmitting} fullWidth>
                  {isSubmitting ? (
                    <span>Sending message...</span>
                  ) : (
                    <>
                      <span>Send project details</span>
                      <Send className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>

                {/* Privacy & NDA Note */}
                <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>No spam. NDA available on request.</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
