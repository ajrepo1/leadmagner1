'use client';

import type { FC } from 'react';
import { useMemo } from 'react';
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

  const handleDownload = async () => {
    toast({ title: 'Generating PDF...', description: 'Please wait a moment.' });
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4',
      });
      
      doc.setTextColor(textColor);

      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, options = {}) => {
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, x, y, options);
        return (lines.length * doc.getLineHeight()) / doc.getFont().scaleFactor;
      };
      
      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;
      const margin = 40;
      let cursor = margin;
      
      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(28);
      doc.setTextColor(primaryColor);
      addWrappedText(title, pageWidth / 2, cursor, pageWidth - margin * 2, { align: 'center' });
      cursor += 40;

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

      // Content
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.setTextColor(textColor);
      
      const lines = content.split('\n');
      for (const line of lines) {
        if (cursor > pageHeight - margin) {
          doc.addPage();
          cursor = margin;
        }

        if (line.startsWith('### ')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(18);
          doc.setTextColor(primaryColor);
          cursor += 10;
          const hHeight = addWrappedText(line.substring(4), pageWidth / 2, cursor, pageWidth - margin * 2, { align: 'center' });
          cursor += hHeight + 5;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(12);
          doc.setTextColor(textColor);
        } else if (line.startsWith('- ')) {
          const itemText = `• ${line.substring(2)}`;
          const pHeight = addWrappedText(itemText, margin + 10, cursor, pageWidth - margin * 2 - 10);
          cursor += pHeight;
        } else if (line.trim() !== '') {
           const pHeight = addWrappedText(line, margin, cursor, pageWidth - margin * 2);
           cursor += pHeight;
        } else {
            cursor += 10;
        }
      }

      // Footer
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
  
  const renderedContent = useMemo(() => {
    const lines = content.split('\n');
    let elements = [];
    let listItems = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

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
            fontSize: '18px',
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
