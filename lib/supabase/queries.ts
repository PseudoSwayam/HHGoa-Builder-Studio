import { supabase } from './server';
import { generateSlug } from '@/lib/utils/slugs';
import { withTimeout } from '@/lib/utils/withTimeout';

const DB_TIMEOUT_MS = 8_000;
const MAX_SLUG_ATTEMPTS = 5;

export interface ReservedCard {
  slug: string;
  cardId: string;
}

/**
 * Claims a unique slug and inserts a placeholder builder_cards row
 * (empty image_url, minimal builder_data) so the slug exists before the
 * final Builder Pass — with its QR code baked in — is ever composited.
 * Postgres' unique constraint on `slug` gives the atomicity for free; a
 * 23505 collision just means "try a fresh slug," not a real failure.
 */
export async function reserveBuilderCardSlug(name: string): Promise<ReservedCard> {
  let attempts = 0;
  while (attempts < MAX_SLUG_ATTEMPTS) {
    const slug = generateSlug(name);
    const { data: inserted, error } = await withTimeout(
      supabase
        .from('builder_cards')
        .insert({
          slug,
          builder_data: { name },
          image_url: '', // filled in once the upload completes
        })
        .select('id')
        .single(),
      DB_TIMEOUT_MS,
      'Database insert timed out'
    );

    if (!error && inserted) {
      return { slug, cardId: inserted.id };
    }

    if (error?.code !== '23505') {
      throw new Error(error?.message || 'Database error');
    }
    attempts++;
  }
  throw new Error('Failed to generate a unique identity');
}
