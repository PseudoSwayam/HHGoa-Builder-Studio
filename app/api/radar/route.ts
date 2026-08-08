export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '24', 10), 60);
    const cursorId = searchParams.get('cursor');

    let query = supabase
      .from('builder_cards')
      .select('*', { count: 'exact' })
      .neq('image_url', '') // exclude reserved-but-never-finalized rows (see /api/cards/reserve)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (cursorId) {
      // For cursor pagination, fetch the cursor doc first to get its created_at
      const { data: cursorDoc } = await supabase
        .from('builder_cards')
        .select('created_at')
        .eq('id', cursorId)
        .single();
        
      if (cursorDoc) {
        query = query.lt('created_at', cursorDoc.created_at);
      }
    }

    const { data: items, error, count } = await query;
    if (error) throw error;

    const formattedItems = (items || []).map(item => ({
      id: item.id,
      slug: item.slug,
      name: item.builder_data?.name,
      role: item.builder_data?.role,
      github: item.builder_data?.github,
      assetUrl: item.image_url,
      createdAt: item.created_at,
    }));

    const nextCursor = items && items.length === limit ? items[items.length - 1].id : null;

    return NextResponse.json({ items: formattedItems, nextCursor, totalCount: cursorId ? undefined : count });
  } catch (error) {
    console.error('Radar feed error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
