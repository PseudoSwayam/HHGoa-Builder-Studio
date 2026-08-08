import { ImageResponse } from 'next/og';
import { supabase } from '@/lib/supabase/server';

export const alt = 'Hacker House Goa Builder Identity';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: { slug: string } }) {
  try {
    const slug = params.slug;
    
    // Resolve slug to card via Supabase
    const { data: card, error } = await supabase
      .from('builder_cards')
      .select('*')
      .eq('slug', slug)
      .single();
    
    if (error || !card) {
      throw new Error('Not active');
    }

    return new ImageResponse(
      (
        <div
          style={{
            background: '#0B6839', // brand-primary
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'sans-serif',
          }}
        >
          {card.image_url ? (
            <img src={card.image_url} alt="Builder ID" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ color: 'white', fontSize: 64, fontWeight: 'bold' }}>
              {card.builder_data?.name} | Hacker House Goa
            </div>
          )}
        </div>
      ),
      { ...size }
    );
  } catch {
    return new ImageResponse(
      (
        <div style={{ background: '#0B6839', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <h1 style={{ color: 'white', fontSize: 48 }}>Identity Not Found</h1>
        </div>
      ),
      { ...size }
    );
  }
}
