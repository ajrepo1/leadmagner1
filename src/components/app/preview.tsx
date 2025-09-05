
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
import { htmlToText } from 'html-to-text';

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
      const titleLines = doc.splitTextToSize(title, pageWidth - margin * 2);
      doc.text(titleLines, pageWidth / 2, cursor, { align: 'center' });
      cursor += (titleLines.length * 20) + 10;

      // Logo
      if (logoUrl) {
          try {
              const response = await fetch(logoUrl);
              const blob = await response.blob();
              const reader = new FileReader();
              const dataUrl = await new Promise<string>(resolve => {
                  reader.onload = e => resolve(e.target!.result as string);
                  reader.readAsDataURL(blob);
              });
              const img = new Image();
              img.src = dataUrl;
              await new Promise(resolve => img.onload = resolve);
              const imgWidth = 60;
              const imgHeight = (img.height * imgWidth) / img.width;
              if (cursor + imgHeight > pageHeight - margin) {
                doc.addPage();
                cursor = margin;
              }
              doc.addImage(img, 'PNG', (pageWidth - imgWidth) / 2, cursor, imgWidth, imgHeight);
              cursor += imgHeight + 20;
          } catch (e) {
              console.error("Error adding logo:", e);
          }
      }
      
      doc.setTextColor(textColor);

      const plainTextContent = htmlToText(content, {
        wordwrap: false,
        selectors: [
          { selector: 'h1', options: { uppercase: false, prefix: 'H1: ' } },
          { selector: 'h2', options: { uppercase: false, prefix: 'H2: ' } },
          { selector: 'h3', options: { uppercase: false, prefix: 'H3: ' } },
          { selector: 'li', options: { itemPrefix: '• ' } },
        ]
      });

      const lines = plainTextContent.split('\n');
      
      for (const line of lines) {
        if (cursor > pageHeight - margin - 20) {
          doc.addPage();
          cursor = margin;
        }
        
        const trimmedLine = line.trim();
        if (!trimmedLine) {
            cursor += 10; // Add space for empty lines
            continue;
        }

        let textToRender = trimmedLine;
        let isHeader = false;
        let headerAlign: 'center' | 'left' = 'left';
        let fontSize = 12;
        let fontStyle = 'normal';

        if (trimmedLine.startsWith('H1: ')) {
          doc.setFontSize(22);
          doc.setFont('helvetica', 'bold');
          textToRender = trimmedLine.substring(4);
          isHeader = true;
          headerAlign = 'center';
        } else if (trimmedLine.startsWith('H2: ')) {
          doc.setFontSize(18);
          doc.setFont('helvetica', 'bold');
          textToRender = trimmedLine.substring(4);
          isHeader = true;
           headerAlign = 'center';
        } else if (trimmedLine.startsWith('H3: ')) {
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          textToRender = trimmedLine.substring(4);
          isHeader = true;
           headerAlign = 'center';
        } else if (trimmedLine.startsWith('• ')) {
           doc.setFontSize(12);
           doc.setFont('helvetica', 'normal');
           textToRender = ` ${trimmedLine}`;
        } else {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
        }
        
        const splitText = doc.splitTextToSize(textToRender, pageWidth - margin * 2 - (trimmedLine.startsWith('• ') ? 10 : 0));
        
        for (const textLine of splitText) {
            if (cursor > pageHeight - margin) {
                doc.addPage();
                cursor = margin;
            }
            const xPos = isHeader ? pageWidth / 2 : (trimmedLine.startsWith('• ') ? margin + 5 : margin);
            const align = isHeader ? headerAlign : 'left';
            doc.text(textLine, xPos, cursor, { align });
            cursor += 14; 
        }
        
        cursor += isHeader ? 8 : 4;
      }

      const pageCount = (doc.internal as any).getNumberOfPages();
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
            'bg-white text-black font-body w-full min-h-full',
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
          <div className="preview-content" dangerouslySetInnerHTML={{ __html: content }}></div>
          <div className="preview-footer">
            <p>Generated with Lead Magnet Forge</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Preview;
