'use client';

import React, { useEffect, useState } from 'react';
import { useBuilderStore } from '@/lib/store/builderStore';
import { blobRegistry, preloadCardAssets } from '@/lib/canvas';
import { WorkspaceShell } from '@/components/builder/panels/WorkspaceShell';
import { LeftPanel } from '@/components/builder/panels/LeftPanel';
import { RightPanel } from '@/components/builder/panels/RightPanel';
import { BottomActionBar } from '@/components/builder/panels/BottomActionBar';
import { TipsPanel } from '@/components/builder/panels/TipsPanel';
import { UploadZone } from '@/components/builder/photo/UploadZone';
import { CropStage } from '@/components/builder/photo/CropStage';
import { BuilderDetailsForm, isDetailsValid } from '@/components/builder/details/BuilderDetailsForm';
import { LivePreviewCanvas } from '@/components/builder/preview/LivePreviewCanvas';
import { GenerationProgress } from '@/components/builder/generation/GenerationProgress';
import { SuccessScreen } from '@/components/builder/success/SuccessScreen';
import { ErrorBoundary } from '@/components/builder/ErrorBoundary';
import { BuildActionButton } from '@/components/builder/BuildActionButton';
import type { GenerateCardResult } from '@/lib/hooks/useGenerateCard';

function StepErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="border-2 border-brand-pink bg-brand-offwhite p-6 text-center shadow-paper-md">
      <p className="font-mono text-sm text-brand-black/70">Something went wrong loading this part of the studio.</p>
      <BuildActionButton tone="outline" size="sm" onClick={onRetry} className="mt-4 text-brand-primary">
        Try again
      </BuildActionButton>
    </div>
  );
}

function useOnlineStatus() {
  const [isOffline, setIsOffline] = useState(false);
  useEffect(() => {
    setIsOffline(typeof navigator !== 'undefined' && !navigator.onLine);
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);
  return isOffline;
}

export default function BuildPage() {
  const { data, currentStep, updateData, setStep, reset } = useBuilderStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState<GenerateCardResult | null>(null);
  const isOffline = useOnlineStatus();

  // Warm the image cache for the fixed set of Builder Pass assets before the
  // user uploads anything, so the very first live render isn't slowed by a
  // cold fetch of the frame/overlay/ribbon/badge/watermark artwork.
  useEffect(() => {
    preloadCardAssets();
  }, []);

  if (currentStep === 'success' && generationResult) {
    return (
      <SuccessScreen
        result={generationResult}
        onCreateAnother={() => {
          blobRegistry.revokeAll();
          reset();
          setGenerationResult(null);
        }}
      />
    );
  }

  const hasPhoto = !!data.photoUrl;
  const detailsValid = isDetailsValid(data);
  const canGenerate = hasPhoto && detailsValid && !isOffline;
  const activeStep = hasPhoto ? 'details' : 'photo';

  return (
    <>
      <WorkspaceShell
        currentStep={currentStep === 'success' ? 'success' : activeStep}
        center={<LivePreviewCanvas />}
        left={
          <LeftPanel>
            <ErrorBoundary fallback={(retry) => <StepErrorFallback onRetry={retry} />}>
              <div className="space-y-10">
                <div className="border-y-2 border-brand-primary py-4">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
                    01 / Your photo
                  </p>
                  <h2 className="mt-2 font-heading text-[clamp(3rem,8vw,5.8rem)] font-bold uppercase leading-[0.75] text-brand-primary">
                    Add your photo
                  </h2>
                  <p className="mt-4 max-w-md font-mono text-sm leading-relaxed text-brand-black/65">
                    Upload, crop, and position the image that anchors your Builder Pass.
                  </p>
                </div>

                <UploadZone
                  photoUrl={data.photoUrl ?? null}
                  onUpload={(url) =>
                    updateData({ photoUrl: url, cropX: undefined, cropY: undefined, cropScale: undefined })
                  }
                  onRemove={() =>
                    updateData({ photoUrl: null, cropX: undefined, cropY: undefined, cropScale: undefined })
                  }
                />

                {data.photoUrl && (
                  <CropStage
                    photoUrl={data.photoUrl}
                    initialCropX={data.cropX}
                    initialCropY={data.cropY}
                    initialCropScale={data.cropScale}
                    onCommit={(t) => updateData({ cropX: t.offsetX, cropY: t.offsetY, cropScale: t.scale })}
                  />
                )}

                <BuilderDetailsForm />
              </div>
            </ErrorBoundary>
          </LeftPanel>
        }
        right={
          <RightPanel>
            <TipsPanel step={activeStep} isOffline={isOffline} hasPhoto={hasPhoto} detailsValid={detailsValid} />
          </RightPanel>
        }
        bottom={
          <BottomActionBar
            onNext={() => setIsGenerating(true)}
            nextLabel={isOffline ? "You're offline" : 'Generate your Builder Pass'}
            nextDisabled={!canGenerate}
            nextPending={isGenerating}
            statusLabel={
              isOffline
                ? 'Reconnect before generating.'
                : canGenerate
                  ? 'Ready to mint your Builder Pass.'
                  : 'Add a photo, name, and Builder Tag to continue.'
            }
          />
        }
      />

      {isGenerating && (
        <ErrorBoundary
          fallback={(retry) => (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary/95 p-4">
              <StepErrorFallback onRetry={retry} />
            </div>
          )}
        >
          <GenerationProgress
            onComplete={(result) => {
              setGenerationResult(result);
              reset();
              setIsGenerating(false);
              setStep('success');
            }}
            onCancel={() => setIsGenerating(false)}
          />
        </ErrorBoundary>
      )}
    </>
  );
}
