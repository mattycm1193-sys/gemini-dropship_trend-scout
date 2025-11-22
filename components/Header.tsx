
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10 py-4 border-b border-gray-700/50">
      <div className="container mx-auto px-4 flex items-center justify-center">
        {/* Fix: Removed missing SparkleIcon component. */}
        <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 ml-3">
          Global Niche Hunter
        </h1>
      </div>
    </header>
  );
};

export default Header;
