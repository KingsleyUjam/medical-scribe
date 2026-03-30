import React from 'react';
import { Button } from './ui/button';
import { Copy, Download, Trash2, FileText, Library, Settings } from 'lucide-react';
import { DocumentButtons } from './DocumentButtons';
import { useNavigate } from 'react-router-dom';

interface TopRightMenuProps {
  hasContent: boolean;
  formattedNote: string;
  onCopy: () => void;
  onDownload: () => void;
  onClear: () => void;
}

export const TopRightMenu = ({ 
  hasContent, 
  formattedNote, 
  onCopy, 
  onDownload, 
  onClear 
}: TopRightMenuProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2">
      <Button 
        onClick={() => navigate('/templates')} 
        size="sm"
        variant="outline"
      >
        <Library className="w-4 h-4 mr-1" /> Templates
      </Button>
      <Button
        onClick={() => navigate('/settings')}
        size="sm"
        variant="outline"
      >
        <Settings className="w-4 h-4 mr-1" /> Settings
      </Button>
      <Button 
        onClick={onCopy} 
        disabled={!hasContent}
        size="sm"
        variant="outline"
      >
        <Copy className="w-4 h-4 mr-1" /> Copy
      </Button>
      <Button 
        onClick={onDownload} 
        disabled={!hasContent}
        size="sm"
        variant="outline"
      >
        <Download className="w-4 h-4 mr-1" /> Download
      </Button>
      <DocumentButtons transcript={formattedNote} disabled={!formattedNote} />

      <Button 
        onClick={onClear} 
        variant="outline" 
        disabled={!hasContent}
        size="sm"
      >
        <Trash2 className="w-4 h-4 mr-1" /> Clear
      </Button>
    </div>
  );
};
