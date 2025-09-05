'use client';

import type { FC } from 'react';
import { FileCheck, FileText, Book, Lightbulb } from 'lucide-react';
import type { StepProps, LeadMagnetType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const iconMap: Record<string, React.ElementType> = {
  Checklist: FileCheck,
  Guide: FileText,
  Ebook: Book,
  'Cheat Sheet': Lightbulb,
};

const TypeCard: FC<{ type: LeadMagnetType; onSelect: (type: string) => void; isSelected: boolean }> = ({ type, onSelect, isSelected }) => {
  const Icon = iconMap[type.type] || FileText;
  return (
    <Label
      htmlFor={type.type}
      className={cn(
        'block rounded-lg border p-4 cursor-pointer transition-all',
        isSelected ? 'border-primary ring-2 ring-primary bg-primary/5' : 'hover:bg-accent/50 hover:border-accent'
      )}
    >
      <div className="flex items-start gap-4">
        <RadioGroupItem value={type.type} id={type.type} className="mt-1" />
        <div>
          <div className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-lg">{type.type}</h3>
          </div>
          <p className="text-muted-foreground text-sm mt-1">{type.reasoning}</p>
        </div>
      </div>
    </Label>
  );
};

const TypeStep: FC<Pick<StepProps, 'appState' | 'onTypeSelect'>> = ({ appState, onTypeSelect }) => {
  return (
    <Card className="w-full max-w-3xl mx-auto animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Choose a Format</CardTitle>
        <CardDescription>
          Based on your niche, &quot;{appState.selectedNiche}&quot;, we recommend these formats.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          defaultValue={appState.selectedLeadMagnetType}
          onValueChange={onTypeSelect}
          className="space-y-4"
        >
          {appState.leadMagnetTypes.map(type => (
            <TypeCard
              key={type.type}
              type={type}
              onSelect={onTypeSelect}
              isSelected={appState.selectedLeadMagnetType === type.type}
            />
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
};

export default TypeStep;
