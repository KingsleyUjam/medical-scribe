import React from 'react';
import { Clock, TrendingUp } from 'lucide-react';

interface Props {
  minutesUsed: number;
  minutesAllowed: number;
  tier: string;
}

export const UsageTracker = ({ minutesUsed, minutesAllowed, tier }: Props) => {
  const percentage = (minutesUsed / minutesAllowed) * 100;
  const remaining = minutesAllowed - minutesUsed;
  const isLow = remaining <= 30;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800">Usage This Cycle</h3>
        </div>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium capitalize">
          {tier}
        </span>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">{minutesUsed} / {minutesAllowed} minutes</span>
          <span className={`font-medium ${isLow ? 'text-red-600' : 'text-gray-700'}`}>
            {remaining} min remaining
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              isLow ? 'bg-red-500' : percentage > 70 ? 'bg-yellow-500' : 'bg-blue-600'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>

      {isLow && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
          <TrendingUp className="w-4 h-4 text-red-600 mt-0.5" />
          <p className="text-sm text-red-700">
            Low on minutes! Consider upgrading to continue using the service.
          </p>
        </div>
      )}
    </div>
  );
};
