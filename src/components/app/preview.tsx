'use client';

import type { FC } from 'react';
import { useMemo } from 'react';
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
        windowWidth: previewElement.scrollWidth,
        windowHeight: previewElement.scrollHeight,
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
      
      const ratio = pdfWidth / canvasWidth;
      const totalPdfHeight = canvasHeight * ratio;
      
      let heightLeft = totalPdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - totalPdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight);
        heightLeft -= pdfHeight;
      }
      
      pdf.save(`${title.replace(/ /g, '_')}.pdf`);

      toast({ title: 'PDF downloaded successfully!', variant: 'default' });

    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to generate PDF.', description: 'An error occurred during PDF generation.', variant: 'destructive' });
    }
  };
  
  const renderedContent = useMemo(() => {
    const lines = content.split('\n');
    let elements = [];
    let listItems = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // If we encounter a line that doesn't start with '-', but we have list items, close the list.
        if (!line.startsWith('- ') && listItems.length > 0) {
            elements.push(<ul key={`ul-${i - 1}`}>{listItems}</ul>);
            listItems = [];
        }

        if (line.startsWith('### ')) {
            elements.push(<h2 key={i}>{line.substring(4)}</h2>);
        } else if (line.startsWith('- ')) {
            listItems.push(<li key={i}>{line.substring(2)}</li>);
        } else if (line.trim() === '') {
            elements.push(<br key={i} />);
        } else {
            elements.push(<p key={i}>{line}</p>);
        }
    }

    // If there are any remaining list items after the loop, add them.
    if (listItems.length > 0) {
        elements.push(<ul key={`ul-${lines.length}`}>{listItems}</ul>);
    }

    return elements;
  }, [content]);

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
            'bg-white text-black font-body w-full min-h-[297mm] p-8',
            `template-${template}`
          )}
          style={{
            '--preview-primary': primaryColor,
            color: textColor,
            fontSize: '22px',
          } as React.CSSProperties}
        >
          <div className="preview-header">
            {logoUrl && <img src={logoUrl} alt="Logo" className="preview-logo" data-ai-hint="logo" />}
            <h1 className="preview-title">{title}</h1>
          </div>
          <div className="preview-content">
             {renderedContent}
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
