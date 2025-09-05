'use client';

import type { ChangeEvent, FC } from 'react';
import type { StepProps, Template } from '@/lib/types';
import Preview from './preview';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image as ImageIcon, Palette, LayoutTemplate } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Editor } from '@tinymce/tinymce-react';

const templates: { name: Template; label: string; imageUrl: string }[] = [
  { name: 'classic', label: 'Classic', imageUrl: 'https://picsum.photos/200/280?random=1' },
  { name: 'modern', label: 'Modern', imageUrl: 'https://picsum.photos/200/280?random=2' },
  { name: 'minimalist', label: 'Minimalist', imageUrl: 'https://picsum.photos/200/280?random=3' },
];

const CustomizeStep: FC<Pick<StepProps, 'appState' | 'onUpdateLeadMagnet' | 'onUpdateCustomization'>> = ({
  appState,
  onUpdateLeadMagnet,
  onUpdateCustomization,
}) => {
  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateCustomization('logoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  return (
    <div className="grid lg:grid-cols-2 gap-8 w-full animate-in fade-in-50">
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="content">
            <TabsList className="w-full justify-start rounded-b-none rounded-t-lg p-2 h-auto bg-muted">
              <TabsTrigger value="content" className="flex-1"><Palette className="h-4 w-4 mr-2" /> Content</TabsTrigger>
              <TabsTrigger value="design" className="flex-1"><ImageIcon className="h-4 w-4 mr-2" /> Design</TabsTrigger>
              <TabsTrigger value="template" className="flex-1"><LayoutTemplate className="h-4 w-4 mr-2" /> Template</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[70vh]">
              <div className="p-6">
                <TabsContent value="content" className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={appState.leadMagnet.title}
                      onChange={(e) => onUpdateLeadMagnet('title', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">Content</Label>
                    <div className="bg-white mt-2">
                      <Editor
                        apiKey="YOUR_TINYMCE_API_KEY"
                        init={{
                          height: 400,
                          menubar: false,
                          plugins: [
                            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                            'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                          ],
                          toolbar: 'undo redo | blocks | ' +
                            'bold italic forecolor | alignleft aligncenter ' +
                            'alignright alignjustify | bullist numlist outdent indent | ' +
                            'removeformat | help',
                          content_style: 'body { font-family:Inter,sans-serif; font-size:14px }',
                          skin: (document.body.classList.contains('dark') ? 'oxide-dark' : 'oxide'),
                          content_css: (document.body.classList.contains('dark') ? 'dark' : 'default')
                        }}
                        value={appState.leadMagnet.content}
                        onEditorChange={(content) => onUpdateLeadMagnet('content', content)}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="design" className="space-y-6">
                  <div>
                    <Label htmlFor="logo">Logo</Label>
                    <Input id="logo" type="file" accept="image/*" onChange={handleLogoUpload} />
                    <p className="text-xs text-muted-foreground mt-1">Upload your company logo.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <Input
                        id="primaryColor"
                        type="color"
                        value={appState.leadMagnet.customization.primaryColor}
                        onChange={(e) => onUpdateCustomization('primaryColor', e.target.value)}
                        className="p-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="textColor">Text Color</Label>
                      <Input
                        id="textColor"
                        type="color"
                        value={appState.leadMagnet.customization.textColor}
                        onChange={(e) => onUpdateCustomization('textColor', e.target.value)}
                        className="p-1"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="template">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {templates.map(template => (
                      <div key={template.name}>
                        <button
                          onClick={() => onUpdateCustomization('template', template.name)}
                          className={cn(
                            'rounded-md border-2 p-1 transition-all w-full',
                            appState.leadMagnet.customization.template === template.name
                              ? 'border-primary ring-2 ring-primary'
                              : 'border-transparent hover:border-primary/50'
                          )}
                        >
                          <Image
                            src={template.imageUrl}
                            alt={template.label}
                            width={200}
                            height={280}
                            data-ai-hint="template thumbnail"
                            className="rounded-sm aspect-[5/7] object-cover"
                          />
                        </button>
                        <p className="text-center text-sm font-medium mt-2">{template.label}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </CardContent>
      </Card>

      <div className="h-[75vh] lg:h-auto">
        <Preview leadMagnet={appState.leadMagnet} />
      </div>
    </div>
  );
};

export default CustomizeStep;
