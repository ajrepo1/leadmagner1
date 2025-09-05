'use client';

import type { ChangeEvent, FC } from 'react';
import { useState, useTransition } from 'react';
import { suggestRelevantSubniches, type SuggestRelevantSubnichesOutput } from '@/ai/flows/suggest-relevant-subniches';
import { recommendLeadMagnetTypes, type RecommendLeadMagnetTypesOutput } from '@/ai/flows/recommend-lead-magnet-types';
import { generateCoreLeadMagnetContent, type GenerateCoreLeadMagnetContentOutput } from '@/ai/flows/generate-core-lead-magnet-content';

import { useToast } from '@/hooks/use-toast';
import type { AppState, Step } from '@/lib/types';
import AppHeader from '@/components/layout/header';
import Stepper from '@/components/app/stepper';
import NicheStep from '@/components/app/niche-step';
import TypeStep from '@/components/app/type-step';
import CustomizeStep from '@/components/app/customize-step';
import Loading from './loading';

const steps: { name: Step; title: string }[] = [
  { name: 'niche', title: 'Select Your Niche' },
  { name: 'type', title: 'Choose a Format' },
  { name: 'customize', title: 'Customize & Download' },
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>({
    step: 'niche',
    keyword: '',
    subNiches: [],
    selectedNiche: '',
    leadMagnetTypes: [],
    selectedLeadMagnetType: '',
    leadMagnet: {
      title: '',
      content: '',
      customization: {
        logoUrl: null,
        primaryColor: '#FF7043',
        textColor: '#1a1a1a',
        template: 'classic',
      },
    },
  });

  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleKeywordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAppState(prev => ({ ...prev, keyword: e.target.value }));
  };

  const handleFindNiches = () => {
    if (!appState.keyword) {
      toast({ title: 'Please enter a keyword.', variant: 'destructive' });
      return;
    }
    startTransition(async () => {
      try {
        const result: SuggestRelevantSubnichesOutput = await suggestRelevantSubniches({ keyword: appState.keyword });
        setAppState(prev => ({ ...prev, subNiches: result.subNiches }));
      } catch (error) {
        toast({ title: 'Failed to suggest niches. Please try again.', variant: 'destructive' });
      }
    });
  };

  const handleNicheSelect = (niche: string) => {
    startTransition(async () => {
      try {
        const result: RecommendLeadMagnetTypesOutput = await recommendLeadMagnetTypes({ niche });
        setAppState(prev => ({
          ...prev,
          selectedNiche: niche,
          leadMagnetTypes: result.leadMagnetTypes,
          step: 'type',
        }));
      } catch (error) {
        toast({ title: 'Failed to recommend types. Please try again.', variant: 'destructive' });
      }
    });
  };

  const handleTypeSelect = (type: string) => {
    startTransition(async () => {
      try {
        const result: GenerateCoreLeadMagnetContentOutput = await generateCoreLeadMagnetContent({
          niche: appState.selectedNiche,
          leadMagnetType: type,
        });

        // Simple parsing for title
        const [title, ...contentParts] = result.content.split('\n\n');
        const content = contentParts.join('\n\n');

        setAppState(prev => ({
          ...prev,
          selectedLeadMagnetType: type,
          leadMagnet: {
            ...prev.leadMagnet,
            title: title || `Your ${type} on ${appState.selectedNiche}`,
            content: content || result.content,
          },
          step: 'customize',
        }));
      } catch (error) {
        toast({ title: 'Failed to generate content. Please try again.', variant: 'destructive' });
      }
    });
  };

  const updateLeadMagnet = <K extends keyof AppState['leadMagnet']>(key: K, value: AppState['leadMagnet'][K]) => {
    setAppState(prev => ({
      ...prev,
      leadMagnet: { ...prev.leadMagnet, [key]: value },
    }));
  };
  
  const updateCustomization = <K extends keyof AppState['leadMagnet']['customization']>(
    key: K,
    value: AppState['leadMagnet']['customization'][K]
  ) => {
    setAppState(prev => ({
      ...prev,
      leadMagnet: {
        ...prev.leadMagnet,
        customization: {
          ...prev.leadMagnet.customization,
          [key]: value,
        },
      },
    }));
  };

  const currentStepInfo = steps.find(s => s.name === appState.step);
  const currentStepIndex = steps.findIndex(s => s.name === appState.step);

  const StepComponent = {
    niche: NicheStep,
    type: TypeStep,
    customize: CustomizeStep,
  }[appState.step] as FC<any>;

  return (
    <div className="flex flex-col items-center min-h-screen p-4 sm:p-6 lg:p-8">
      <AppHeader />
      <Stepper steps={steps.map(s => s.title)} currentStep={currentStepIndex} />
      <main className="w-full max-w-7xl mt-8">
        {isPending ? (
          <Loading />
        ) : (
          <StepComponent
            appState={appState}
            onKeywordChange={handleKeywordChange}
            onFindNiches={handleFindNiches}
            onNicheSelect={handleNicheSelect}
            onTypeSelect={handleTypeSelect}
            onUpdateLeadMagnet={updateLeadMagnet}
            onUpdateCustomization={updateCustomization}
          />
        )}
      </main>
    </div>
  );
}
