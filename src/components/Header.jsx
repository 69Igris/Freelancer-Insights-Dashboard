import React from 'react';

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto py-4 px-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Freelancer Insights Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Data Analysis and Market Trends</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
