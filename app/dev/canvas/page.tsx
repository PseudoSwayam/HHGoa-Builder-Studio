'use client';

import React, { useState, useRef, useEffect } from 'react';
import { renderIDCard, renderSocialAsset, UserState, blobRegistry } from '@/lib/canvas';
import { PillButton } from '@/components/ui/PillButton';
import { SectionHeader } from '@/components/ui/SectionHeader';

export default function CanvasDevPage() {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [userState, setUserState] = useState<UserState>({
    name: 'Swayam',
    role: 'Frontend Engineer',
    photoUrl: null,
  });

  // Ensure fonts are loaded before trying to render
  const [fontsLoaded, setFontsLoaded] = useState(false);
  useEffect(() => {
    document.fonts.ready.then(() => setFontsLoaded(true));
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Use BlobRegistry to manage the object URL
    const url = blobRegistry.register('test-photo', file);
    setUserState(prev => ({ ...prev, photoUrl: url }));
  };

  const generateCard = async () => {
    if (!fontsLoaded) return;
    setLoading(true);
    try {
      const result = await renderIDCard(userState);
      setDataUrl(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateSocial = async () => {
    if (!fontsLoaded) return;
    setLoading(true);
    try {
      const result = await renderSocialAsset(userState, 'square');
      setDataUrl(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-primary p-10 font-body text-brand-white">
      <div className="mx-auto max-w-5xl space-y-12">
        <SectionHeader eyebrow="Dev" title="Canvas Engine" />

        <div className="grid gap-10 md:grid-cols-2">
          {/* Controls */}
          <div className="space-y-6 rounded-lg bg-brand-offwhite p-8 text-brand-black shadow-paper-lg">
            <h2 className="font-heading text-2xl font-bold uppercase">Test Data</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase">Name</label>
                <input 
                  type="text" 
                  value={userState.name} 
                  onChange={e => setUserState(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded border border-black/20 p-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold uppercase">Role</label>
                <input 
                  type="text" 
                  value={userState.role} 
                  onChange={e => setUserState(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full rounded border border-black/20 p-2"
                />
              </div>

              <div>
                <label className="block text-sm font-bold uppercase">Photo</label>
                <input 
                  type="file" 
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  className="w-full text-sm"
                />
                {userState.photoUrl && (
                  <p className="mt-1 text-xs text-brand-primary">Photo loaded in registry.</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <PillButton onClick={generateCard} disabled={loading || !fontsLoaded}>
                {loading ? 'Rendering...' : 'Render ID Card'}
              </PillButton>
              <PillButton variant="outline" onClick={generateSocial} disabled={loading || !fontsLoaded}>
                Render Social
              </PillButton>
            </div>
            
            {!fontsLoaded && (
              <p className="text-xs text-brand-pink">Waiting for fonts to load...</p>
            )}
          </div>

          {/* Output */}
          <div className="flex items-center justify-center rounded-lg bg-black/20 p-4">
            {dataUrl ? (
              <img src={dataUrl} alt="Generated Asset" className="max-h-[600px] w-auto max-w-full rounded shadow-paper-lg" />
            ) : (
              <p className="text-sm opacity-60">Canvas output will appear here</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
