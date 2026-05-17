// src/components/layout/Footer.tsx

import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-4 mt-auto">
      <div className="container mx-auto px-6">
        {/* All content centered */}
        <div className="flex flex-col items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 text-center">
          <p>&copy; 2026 Blessings Tech Solutions. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for great events
          </p>
        </div>
      </div>
    </footer>
  );
};