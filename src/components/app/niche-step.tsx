'use client';

import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2, Search } from 'lucide-react';
import type { StepProps } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

const FormSchema = z.object({
  keyword: z.string().min(2, {
    message: 'Keyword must be at least 2 characters.',
  }),
});

const NicheStep: FC<Pick<StepProps, 'appState' | 'onKeywordChange' | 'onFindNiches' | 'onNicheSelect'>> = ({
  appState,
  onKeywordChange,
  onFindNiches,
  onNicheSelect,
}) => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      keyword: appState.keyword,
    },
  });

  const handleSubmit = () => {
    onFindNiches();
  };

  return (
    <Card className="w-full max-w-3xl mx-auto animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Find Your Niche</CardTitle>
        <CardDescription>
          Start by entering a broad topic or keyword related to your business. We&apos;ll help you drill down.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex items-start gap-4">
            <FormField
              control={form.control}
              name="keyword"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="sr-only">Keyword</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="e.g., fitness, marketing, cooking"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          onKeywordChange(e);
                        }}
                        className="pl-10"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">
              <Wand2 className="mr-2 h-4 w-4" />
              Find Niches
            </Button>
          </form>
        </Form>
        {appState.subNiches.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-semibold">Select a sub-niche to continue:</h3>
            <div className="flex flex-wrap gap-2">
              {appState.subNiches.map(niche => (
                <Button key={niche} variant="outline" onClick={() => onNicheSelect(niche)}>
                  {niche}
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NicheStep;
