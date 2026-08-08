export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase/server';
import { reserveBuilderCardSlug } from '@/lib/supabase/queries';
import { uploadBuilderCard, deleteBuilderCard } from '@/lib/cloudinary/upload';
import { withTimeout } from '@/lib/utils/withTimeout';

const UPLOAD_TIMEOUT_MS = 20_000;
const DB_TIMEOUT_MS = 8_000;

const generateSchema = z.object({
  name: z.string().min(1),
  role: z.string().optional(),
  github: z.string().optional(),
  photoDataUrl: z.string().optional(),
  frameId: z.string().optional(),
  // Optional: a slug/cardId already reserved via POST /api/cards/reserve —
  // when present, this route finalizes that row instead of creating a new
  // one. Omitting them preserves the original from-scratch behavior.
  slug: z.string().optional(),
  cardId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = generateSchema.parse(body);

    let slug = data.slug ?? '';
    let insertedCardId = data.cardId ?? '';

    // No reservation was made ahead of time — claim one now (original behavior).
    if (!slug || !insertedCardId) {
      const reserved = await reserveBuilderCardSlug(data.name);
      slug = reserved.slug;
      insertedCardId = reserved.cardId;
    }

    // Fill in the full builder_data now that all details are known.
    await withTimeout(
      supabase
        .from('builder_cards')
        .update({
          builder_data: { name: data.name, role: data.role, github: data.github, frameId: data.frameId },
        })
        .eq('id', insertedCardId),
      DB_TIMEOUT_MS,
      'Database update timed out'
    );

    // Upload to Cloudinary (if a photo was provided, else a mock placeholder).
    let assetUrl = 'https://example.com/mock-card.png';
    if (data.photoDataUrl) {
      try {
        assetUrl = await withTimeout(uploadBuilderCard(data.photoDataUrl, slug), UPLOAD_TIMEOUT_MS, 'Upload timed out');
      } catch (uploadError) {
        // The slug is already claimed in Supabase with no image — rather than
        // leave that half-written row behind, roll it back so no orphan
        // persists in either system, then surface the real failure.
        await supabase.from('builder_cards').delete().eq('id', insertedCardId);
        throw uploadError;
      }
    }

    // Update Supabase with the real image URL.
    try {
      await withTimeout(
        supabase.from('builder_cards').update({ image_url: assetUrl }).eq('id', insertedCardId),
        DB_TIMEOUT_MS,
        'Database update timed out'
      );
    } catch (updateError) {
      // The Cloudinary asset now exists but the row can't be finished — roll
      // both back rather than leave an orphaned image or an imageless row.
      if (data.photoDataUrl) await deleteBuilderCard(slug);
      await supabase.from('builder_cards').delete().eq('id', insertedCardId);
      throw updateError;
    }

    return NextResponse.json({ success: true, slug, cardId: insertedCardId, assetUrl });
  } catch (error) {
    console.error('Error generating card:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 400 });
  }
}
