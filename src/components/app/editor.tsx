'use client';

import React, { useEffect, useRef } from 'react';
import EditorJS, { OutputData } from '@editorjs/editorjs';
import Header from '@editorjs/header';
import List from '@editorjs/list';

interface EditorProps {
  initialContent: string;
  onChange: (content: string) => void;
}

const htmlToEditorJsData = (html: string): OutputData => {
  if (typeof window === 'undefined') {
    return { time: Date.now(), blocks: [], version: '2.29.1' };
  }
  const blocks = [];
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  for (const childNode of Array.from(tempDiv.childNodes)) {
    if (childNode.nodeName === 'H1') {
      blocks.push({
        type: 'header',
        data: { text: (childNode as HTMLElement).innerHTML, level: 1 },
      });
    } else if (childNode.nodeName === 'H2') {
      blocks.push({
        type: 'header',
        data: { text: (childNode as HTMLElement).innerHTML, level: 2 },
      });
    } else if (childNode.nodeName === 'H3') {
       blocks.push({
        type: 'header',
        data: { text: (childNode as HTMLElement).innerHTML, level: 3 },
      });
    } else if (childNode.nodeName === 'P') {
      blocks.push({ type: 'paragraph', data: { text: (childNode as HTMLElement).innerHTML } });
    } else if (childNode.nodeName === 'UL') {
      const items = Array.from((childNode as HTMLUListElement).querySelectorAll('li')).map(li => li.innerHTML);
      blocks.push({ type: 'list', data: { style: 'unordered', items } });
    } else if (childNode.nodeName === 'OL') {
        const items = Array.from((childNode as HTMLOListElement).querySelectorAll('li')).map(li => li.innerHTML);
      blocks.push({ type: 'list', data: { style: 'ordered', items } });
    }
  }

  return {
    time: new Date().getTime(),
    blocks: blocks.length > 0 ? blocks : [{ type: 'paragraph', data: { text: '' } }],
    version: '2.29.1',
  };
};

const editorJsDataToHtml = (data: OutputData): string => {
  let html = '';
  data.blocks.forEach(block => {
    switch (block.type) {
      case 'header':
        html += `<h${block.data.level}>${block.data.text}</h${block.data.level}>`;
        break;
      case 'paragraph':
        html += `<p>${block.data.text}</p>`;
        break;
      case 'list':
        const tag = block.data.style === 'ordered' ? 'ol' : 'ul';
        html += `<${tag}>`;
        block.data.items.forEach((item: string) => {
          html += `<li>${item}</li>`;
        });
        html += `</${tag}>`;
        break;
      default:
        break;
    }
  });
  return html;
};

const Editor: React.FC<EditorProps> = ({ initialContent, onChange }) => {
  const editorRef = useRef<EditorJS | null>(null);
  const holderId = `editorjs-container-${React.useId()}`;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
      
    if (!editorRef.current) {
      const editor = new EditorJS({
        holder: holderId,
        tools: {
          header: {
            class: Header,
            inlineToolbar: true,
            config: {
              placeholder: 'Enter a header',
              levels: [1, 2, 3],
              defaultLevel: 2
            }
          },
          list: {
            class: List,
            inlineToolbar: true,
          },
        },
        data: htmlToEditorJsData(initialContent),
        async onChange(api) {
          const savedData = await api.saver.save();
          const html = editorJsDataToHtml(savedData);
          onChange(html);
        },
      });
      editorRef.current = editor;
    }

    return () => {
      if (editorRef.current && typeof editorRef.current.destroy === 'function') {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContent]);

  return <div id={holderId} className="w-full bg-white text-black border rounded-md min-h-[400px] p-4" />;
};

export default Editor;
