
'use client';

import type { FC } from 'react';
import type { LeadMagnet } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { jsPDF } from "jspdf";
import 'jspdf-autotable';
import type { UserOptions } from 'jspdf-autotable';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: UserOptions) => jsPDF;
  }
}

interface PreviewProps {
  leadMagnet: LeadMagnet;
}

const Preview: FC<PreviewProps> = ({ leadMagnet }) => {
  const { toast } = useToast();
  const { title, content, customization } = leadMagnet;
  const { logoUrl, primaryColor, textColor, template } = customization;

  const renderContentForPreview = (text: string) => {
    const lines = text.split('\n');
    const elements = [];
    let listItems: string[] = [];
    
    const flushList = (key: string) => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={key} className="list-disc list-inside mb-4 text-left">
            {listItems.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        );
        listItems = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line.startsWith('### ')) {
        flushList(`ul-${i}-pre`);
        elements.push(<h3 key={i} className="text-xl font-bold mt-4 mb-2 text-center">{line.substring(4)}</h3>);
      } else if (line.startsWith('## ')) {
        flushList(`ul-${i}-pre`);
        elements.push(<h2 key={i} className="text-2xl font-bold mt-6 mb-3 text-center">{line.substring(3)}</h2>);
      } else if (line.startsWith('# ')) {
        flushList(`ul-${i}-pre`);
        elements.push(<h1 key={i} className="text-3xl font-bold mt-8 mb-4 text-center">{line.substring(2)}</h1>);
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        listItems.push(line.substring(2));
      } else {
        flushList(`ul-${i}-pre`);
        if (line) {
          elements.push(<p key={i} className="mb-4 text-left">{line}</p>);
        }
      }
    }
    flushList('ul-final');

    return elements;
  };

  const handleDownload = async () => {
    toast({ title: 'Generating PDF...', description: 'Please wait a moment.' });
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4',
      });
      
      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;
      const margin = 40;
      let cursor = margin;

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(28);
      doc.setTextColor(primaryColor);
      doc.text(title, pageWidth / 2, cursor, { align: 'center' });
      cursor += 30;

      // Logo
      if (logoUrl) {
          try {
              const response = await fetch(logoUrl);
              const blob = await response.blob();
              const reader = new FileReader();
              const dataUrl = await new Promise(resolve => {
                  reader.onload = e => resolve(e.target.result);
                  reader.readAsDataURL(blob);
              });
              const img = new Image();
              img.src = dataUrl as string;
              await new Promise(resolve => img.onload = resolve);
              const imgWidth = 60;
              const imgHeight = (img.height * imgWidth) / img.width;
              doc.addImage(img, 'PNG', (pageWidth - imgWidth) / 2, cursor, imgWidth, imgHeight);
              cursor += imgHeight + 20;
          } catch (e) {
              console.error("Error adding logo:", e);
          }
      }
      
      doc.setTextColor(textColor);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);

      const lines = content.split('\n');
      for (const line of lines) {
        if (cursor > pageHeight - margin) {
          doc.addPage();
          cursor = margin;
        }
        const trimmedLine = line.trim();
        let textToRender = trimmedLine;
        let isHeader = false;
        let isList = false;

        if (trimmedLine.startsWith('# ')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(22);
          textToRender = trimmedLine.substring(2);
          isHeader = true;
        } else if (trimmedLine.startsWith('## ')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(18);
          textToRender = trimmedLine.substring(3);
          isHeader = true;
        } else if (trimmedLine.startsWith('### ')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(14);
          textToRender = trimmedLine.substring(4);
          isHeader = true;
        } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
          textToRender = `• ${trimmedLine.substring(2)}`;
          isList = true;
        }
        
        if (!textToRender) continue;

        const splitText = doc.splitTextToSize(textToRender, pageWidth - margin * 2);
        
        for (const textLine of splitText) {
            if (cursor > pageHeight - margin) {
                doc.addPage();
                cursor = margin;
            }
            const align = isHeader ? 'center' : 'left';
            const xPos = isList ? margin + 10 : (isHeader ? pageWidth / 2 : margin);
            doc.text(textLine, xPos, cursor, { align: isHeader ? 'center' : 'left' });
            cursor += (isHeader ? 18 : 14);
        }
        cursor += (isHeader ? 8 : 4);
        
        // Reset font for next line
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
      }

      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
          doc.text('Generated with Lead Magnet Forge', pageWidth-margin, pageHeight - 10, {align: 'right'})
      }

      doc.save(`${title.replace(/ /g, '_')}.pdf`);
      toast({ title: 'PDF downloaded successfully!', variant: 'default' });

    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to generate PDF.', description: 'An error occurred during PDF generation.', variant: 'destructive' });
    }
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
            'bg-white text-black font-body w-full min-h-full p-8', // min-h-full instead of fixed cm
            `template-${template}`
          )}
          style={{
            '--preview-primary': primaryColor,
            color: textColor,
            fontSize: '18px',
          } as React.CSSProperties}
        >
          <div className="preview-header">
            {logoUrl && <img src={logoUrl} alt="Logo" className="preview-logo" data-ai-hint="logo" />}
            <h1 className="preview-title">{title}</h1>
          </div>
          <div className="preview-content">{renderContentForPreview(content)}</div>
          <div className="preview-footer">
            <p>Generated with Lead Magnet Forge</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Preview;
