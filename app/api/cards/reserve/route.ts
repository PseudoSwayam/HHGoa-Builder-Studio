export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabase } from '@/lib/supabase/server';
import { reserveBuilderCardSlug } from '@/lib/supabase/queries';

const reserveSchema = z.object({
  name: z.string().min(1),
});

const releaseSchema = z.object({
  cardId: z.string().min(1),
});

/**
 * Reserves a unique slug before the final Builder Pass is rendered, so the
 * QR code baked into the card can point at a real /id/[slug] URL. The
 * existing POST /api/cards then finalizes this same row rather than
 * creating a new one — see its optional slug/cardId handling.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name } = reserveSchema.parse(body);
    const { slug, cardId } = await reserveBuilderCardSlug(name);
    return NextResponse.json({ slug, cardId });
  } catch (error) {
    console.error('Error reserving card slug:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 400 });
  }
}

/**
 * Releases a reservation that never made it to a finished card (the
 * generation attempt was superseded, cancelled, or failed before finalizing).
 * Defensively scoped to rows that were never finished — `image_url` is
 * always empty until POST /api/cards's last step sets it — so this can never
 * delete a real, already-shared card even if called with a stale cardId.
 */
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { cardId } = releaseSchema.parse(body);
    await supabase.from('builder_cards').delete().eq('id', cardId).eq('image_url', '');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error releasing reserved card:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 400 });
  }
}
