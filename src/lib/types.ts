import type { recommendLeadMagnetTypes } from "@/ai/flows/recommend-lead-magnet-types";
import type { z } from "zod";

export type Step = 'niche' | 'type' | 'customize';

export type Template = 'classic' | 'modern' | 'minimalist';

export type LeadMagnetCustomization = {
  logoUrl: string | null;
  primaryColor: string;
  textColor: string;
  template: Template;
};

export type LeadMagnet = {
  title: string;
  content: string; // This will now store HTML content
  customization: LeadMagnetCustomization;
};

export type LeadMagnetType = z.infer<ReturnType<typeof recommendLeadMagnetTypes>['__b T_output']>['leadMagnetTypes'][number];

export type AppState = {
  step: Step;
  keyword: string;
  subNiches: string[];
  selectedNiche: string;
  leadMagnetTypes: LeadMagnetType[];
  selectedLeadMagnetType: string;
  leadMagnet: LeadMagnet;
};

export interface StepProps {
  appState: AppState;
  onKeywordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFindNiches: () => void;
  onNicheSelect: (niche: string) => void;
  onTypeSelect: (type: string) => void;
  onUpdateLeadMagnet: <K extends keyof LeadMagnet>(key: K, value: LeadMagnet[K]) => void;
  onUpdateCustomization: <K extends keyof LeadMagnetCustomization>(key: K, value: LeadMagnetCustomization[K]) => void;
}
