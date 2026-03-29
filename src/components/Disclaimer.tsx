import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const Disclaimer = () => {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-yellow-900 mb-1">Important: AI-Generated Content</h4>
          <p className="text-sm text-yellow-800">
            Please review all AI-generated output carefully and ensure it accurately represents the clinical encounter 
            before use. AI systems can make mistakes, omit important details, or misinterpret information. 
            You remain clinically and legally responsible for all documentation.
          </p>
        </div>
      </div>
    </div>
  );
};
