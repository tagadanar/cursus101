import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/useStore';

const FilterPanel: React.FC = () => {
  const { filters, updateFilters, resetFilters } = useStore();

  const semesters = [1, 2, 3, 4];
  const levels = [
    { value: 'foundation', label: 'Foundation', color: 'bg-green-500' },
    { value: 'intermediate', label: 'Intermediate', color: 'bg-blue-500' },
    { value: 'advanced', label: 'Advanced', color: 'bg-purple-500' },
    { value: 'expert', label: 'Expert', color: 'bg-red-500' },
  ];

  const categories = [
    'Mathematics & Logic',
    'Computer Science Theory',
    'Operating Systems',
    'Hardware & Architecture',
    'Networking',
    'Programming',
    'Web Development',
    'Software Engineering',
    'Databases',
    'Data Science',
    'AI & ML',
    'Cloud & DevOps',
    'Security',
    'Project Management',
  ];

  const handleSemesterToggle = (semester: number) => {
    const newSemesters = filters.semesters.includes(semester)
      ? filters.semesters.filter(s => s !== semester)
      : [...filters.semesters, semester];
    updateFilters({ semesters: newSemesters });
  };

  const handleLevelToggle = (level: string) => {
    const newLevels = filters.levels.includes(level as any)
      ? filters.levels.filter(l => l !== level)
      : [...filters.levels, level as any];
    updateFilters({ levels: newLevels });
  };

  const handleCategoryToggle = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    updateFilters({ categories: newCategories });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Filters
        </h2>
        <button
          onClick={resetFilters}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search nodes..."
          value={filters.searchQuery}
          onChange={(e) => updateFilters({ searchQuery: e.target.value })}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Semesters */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Semesters</h3>
        <div className="flex gap-2">
          {semesters.map(semester => (
            <button
              key={semester}
              onClick={() => handleSemesterToggle(semester)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filters.semesters.includes(semester)
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              S{semester}
            </button>
          ))}
        </div>
      </div>

      {/* Levels */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Difficulty Level</h3>
        <div className="flex flex-wrap gap-2">
          {levels.map(level => (
            <button
              key={level.value}
              onClick={() => handleLevelToggle(level.value)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                filters.levels.includes(level.value as any)
                  ? `${level.color} text-white`
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Categories</h3>
        <div className="max-h-48 overflow-y-auto">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => handleCategoryToggle(category)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  filters.categories.includes(category)
                    ? 'bg-indigo-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hours Range */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Hours Range</h3>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minHours || ''}
            onChange={(e) => updateFilters({ minHours: e.target.value ? parseInt(e.target.value) : undefined })}
            className="w-1/2 px-3 py-1 border border-gray-300 rounded text-sm"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxHours || ''}
            onChange={(e) => updateFilters({ maxHours: e.target.value ? parseInt(e.target.value) : undefined })}
            className="w-1/2 px-3 py-1 border border-gray-300 rounded text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;