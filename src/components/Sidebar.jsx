import React from 'react';

const Sidebar = ({ filters, updateFilter, dataStats }) => {
  return (
    <aside className="w-64 bg-white shadow-xl flex-shrink-0 flex flex-col h-full border-r border-gray-100 p-6">
      <h2 className="text-lg font-bold mb-6 text-gray-700 uppercase tracking-wider">Filters</h2>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">Gender</label>
          <select 
            value={filters.gender} 
            onChange={(e) => updateFilter('gender', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 text-gray-700 py-2 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          >
            <option value="All">All</option>
            {dataStats.genders.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Max Age ({filters.age[1]})
          </label>
          <input 
            type="range" 
            min={dataStats.ageMin} 
            max={dataStats.ageMax} 
            value={filters.age[1]} 
            onChange={(e) => updateFilter('age', [filters.age[0], Number(e.target.value)])}
            className="w-full accent-primary"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-600 mb-2">
            Min Experience ({filters.experience[0]} yrs)
          </label>
          <input 
            type="range" 
            min={dataStats.expMin} 
            max={dataStats.expMax} 
            value={filters.experience[0]} 
            onChange={(e) => updateFilter('experience', [Number(e.target.value), filters.experience[1]])}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Min Rating ({filters.rating[0]})
          </label>
          <input 
            type="range" 
            min="0" max="5" step="0.1"
            value={filters.rating[0]} 
            onChange={(e) => updateFilter('rating', [Number(e.target.value), 5])}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">Active Status</label>
           <select 
            value={filters.activeStatus} 
            onChange={(e) => updateFilter('activeStatus', e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 text-gray-700 py-2 px-3 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          >
            <option value="All">All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
