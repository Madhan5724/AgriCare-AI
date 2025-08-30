
import React from 'react';
import { LeafIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center">
        <LeafIcon className="w-8 h-8 text-green-600" />
        <span className="ml-3 text-2xl font-bold text-gray-800 tracking-wider">AgriCare AI</span>
      </div>
    </header>
  );
};
