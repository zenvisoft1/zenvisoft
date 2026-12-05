import type { MetadataRoute } from 'next';
import { getPublishedProjects } from '@/app/actions/projects';
import { getAllBlogArticles } from '@/data/blog';
import { getPublishedServices } from '@/lib/data/services';
import { getVisibleTeam } from '@/lib/data/team';
import { FALLBACK_PUBLIC_SERVICES } from '@/lib/fallback-services';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000';

  const now = new Date();
  const [publishedServices, publishedProjects, visibleTeam] = await Promise.all([
    getPublishedServices(),
    getPublishedProjects(),
    getVisibleTeam(),
  ]);
  const servicesForMap =
    publishedServices.length > 0
      ? publishedServices
      : FALLBACK_PUBLIC_SERVICES;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/case-studies`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${siteUrl}/projects`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/team`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${siteUrl}/reviews`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/careers`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = servicesForMap.map(
    (service) => ({
      url: `${siteUrl}/services/${service.slug}`,
      lastModified: new Date(service.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  );

  const caseStudyRoutes: MetadataRoute.Sitemap = publishedProjects.map(
    (project) => ({
      url: `${siteUrl}/case-studies/${project.slug}`,
      lastModified: new Date(project.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  );

  const blogRoutes: MetadataRoute.Sitemap = getAllBlogArticles().map(
    (article) => ({
      url: `${siteUrl}/blog/${article.slug}`,
      lastModified: new Date(`${article.publishedAt}T00:00:00Z`),
      changeFrequency: 'monthly',
      priority: 0.75,
    })
  );

  const teamRoutes: MetadataRoute.Sitemap = visibleTeam.map((member) => ({
    url: `${siteUrl}/team/${encodeURIComponent(member.slug || member.id)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...caseStudyRoutes,
    ...blogRoutes,
    ...teamRoutes,
  ];
}

