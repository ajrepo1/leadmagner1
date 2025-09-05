'use client';

import type { FC } from 'react';
import type { LeadMagnet } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PreviewProps {
  leadMagnet: LeadMagnet;
}

const Preview: FC<PreviewProps> = ({ leadMagnet }) => {
  const { toast } = useToast();
  const { title, content, customization } = leadMagnet;
  const { logoUrl, primaryColor, textColor, template } = customization;

  const handleDownload = async () => {
    const previewElement = document.getElementById('pdf-preview');
    if (!previewElement) {
      toast({ title: 'Preview element not found.', variant: 'destructive' });
      return;
    }

    toast({ title: 'Generating PDF...', description: 'Please wait a moment.' });

    try {
      const canvas = await html2canvas(previewElement, {
        scale: 2, // Higher scale for better quality
        useCORS: true, 
      });

      const imgData = canvas.toDataURL('image/png');
      
      // A4 dimensions in mm: 210 x 297
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      
      let newCanvasWidth = pdfWidth;
      let newCanvasHeight = newCanvasWidth / ratio;
      
      if (newCanvasHeight > pdfHeight) {
          newCanvasHeight = pdfHeight;
          newCanvasWidth = newCanvasHeight * ratio;
      }
      
      const x = (pdfWidth - newCanvasWidth) / 2;
      const y = (pdfHeight - newCanvasHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, newCanvasWidth, newCanvasHeight);
      pdf.save(`${title.replace(/ /g, '_')}.pdf`);

      toast({ title: 'PDF downloaded successfully!', variant: 'default' });

    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to generate PDF.', description: 'An error occurred during PDF generation.', variant: 'destructive' });
    }
  };
  
  const renderContent = () => {
    const elements: React.ReactNode[] = [];
    const lines = content.split('\n');
    let listItems: string[] = [];
    
    const flushList = (key: string | number) => {
        if (listItems.length > 0) {
            elements.push(
                <ul key={key} className="preview-content-ul">
                    {listItems.map((item, i) => (
                        <li key={i}>{item}</li>
                    ))}
                </ul>
            );
            listItems = [];
        }
    };
    
    lines.forEach((line, index) => {
        if (line.startsWith('### ')) {
            flushList(`list-before-h2-${index}`);
            elements.push(<h2 key={`h2-${index}`} className="preview-content-h2">{line.substring(4)}</h2>);
        } else if (line.startsWith('- ')) {
            listItems.push(line.substring(2));
        } else if (line.trim() !== '') {
            flushList(`list-before-p-${index}`);
            elements.push(<p key={`p-${index}`}>{line}</p>);
        } else {
            flushList(`list-before-blank-${index}`);
        }
    });

    flushList('list-at-end');
    
    return elements;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-headline text-xl font-bold">Live Preview</h2>
        <Button onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      <ScrollArea className="flex-1 bg-white rounded-lg border p-2">
        <div
          id="pdf-preview"
          className={cn(
            'bg-white text-black font-body w-[210mm] min-h-[297mm] scale-[0.3] sm:scale-[0.45] md:scale-[0.35] lg:scale-[0.4] xl:scale-[0.5] origin-top-left',
            template
          )}
          style={{
            '--preview-primary': primaryColor,
            color: textColor,
          } as React.CSSProperties}
        >
          <div className="preview-header">
            {logoUrl && <img src={logoUrl} alt="Logo" className="preview-logo" data-ai-hint="logo" />}
            <h1 className="preview-title">{title}</h1>
          </div>
          <div className="preview-content">
             {renderContent()}
          </div>
          <div className="preview-footer">
            <p>Generated with Lead Magnet Forge</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Preview;
