import React from 'react';
import { TestimonialsSection as PublicTestimonialsSection } from '@/components/reviews/TestimonialsSection';
import { getVisibleReviews } from '@/lib/data/reviews';

/**
 * Home page testimonials block.
 * Loads up to 6 featured, permission-verified visible reviews and renders the scroll-snap carousel.
 * Automatically hides when there are no featured visible reviews.
 */
export async function TestimonialsSection() {
  const reviews = await getVisibleReviews({ featuredOnly: true, limit: 6 });

  if (reviews.length === 0) {
    return null;
  }

  return <PublicTestimonialsSection reviews={reviews} variant="carousel" />;
}
