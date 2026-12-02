import React from 'react';
import { Container } from '@/components/layout/Container';
import { TestimonialsSection } from '@/components/reviews/TestimonialsSection';
import { getReviewsForProject } from '@/lib/data/reviews';
import { connectDB } from '@/lib/db';
import { Project } from '@/models/Project';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.trim().toLowerCase();

  let projectId: string | null = null;
  let projectTitle = slug;

  try {
    await connectDB();
    const projectDoc = await Project.findOne({
      slug: normalizedSlug,
      isPublished: true,
    })
      .select('title')
      .lean();

    if (projectDoc) {
      projectId = String(projectDoc._id);
      projectTitle = projectDoc.title;
    }
  } catch {
    // Offline fallback
  }

  const linkedReviews = projectId
    ? await getReviewsForProject(projectId)
    : [];

  return (
    <div className="flex flex-col w-full bg-white">
      <section className="py-16">
        <Container>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
            Case Study: {projectTitle}
          </h1>
        </Container>
      </section>

      {linkedReviews.length > 0 && (
        <TestimonialsSection
          reviews={linkedReviews}
          variant="grid"
          title="Client feedback on this engagement"
          subtitle="Verified feedback from the stakeholder team behind this release."
        />
      )}
    </div>
  );
}
