import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  FinalCta,
  OfferingsSection,
  ProcessSection,
  RelatedServices,
  ServiceHero,
  ToolsSection,
  WhyChooseSection,
} from '@/components/services';
import {
  getRelatedServices,
  getServiceBySlug,
} from '@/lib/data/services';

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return {
      title: 'Service Not Found | Zenvisoft',
    };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/services/${service.slug}`;
  const metaTitle = service.seo.title || `${service.title} | Zenvisoft`;
  const metaDescription = service.seo.description || service.shortDescription;
  const ogImage = service.hero.image.url || service.cardImage.url;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: 'Zenvisoft',
      type: 'website',
      ...(ogImage ? { images: [{ url: ogImage, alt: service.title }] } : {}),
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const relatedServices = await getRelatedServices(service.slug, 3);
  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/services/${service.slug}`;
  const primaryImage = service.hero.image.url || service.cardImage.url;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.seo.description || service.shortDescription,
    url: canonicalUrl,
    provider: {
      '@type': 'Organization',
      name: 'Zenvisoft',
      url: siteUrl,
    },
    ...(primaryImage ? { image: primaryImage } : {}),
  };

  return (
    <div className="flex flex-col w-full bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <ServiceHero service={service} />
      <OfferingsSection offerings={service.offerings} />
      <ProcessSection process={service.process} />
      <WhyChooseSection service={service} />
      <ToolsSection tools={service.tools} />
      <FinalCta
        title={service.cta.title}
        subtitle={service.cta.subtitle}
        buttonLabel={service.cta.buttonLabel}
        contactHref={`/contact?service=${encodeURIComponent(service.slug)}`}
        whatsAppMessage={`Hello Zenvisoft team, I'd like to discuss ${service.title} and get a free estimate.`}
      />
      <RelatedServices services={relatedServices} />
    </div>
  );
}

