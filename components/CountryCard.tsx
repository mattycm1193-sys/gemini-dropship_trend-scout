import React from 'react';
import { CountryWithDistance, Niche } from '../types';

interface CountryCardProps {
  country: CountryWithDistance;
  onAnalyze: (countryName: string) => void;
  onFindProspects: (countryName: string, niche: Niche) => void;
  closestCountryNames: Set<string>;
}

const ListItem: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <li className="flex items-start">
        <span className="text-purple-400 mr-2 mt-1 flex-shrink-0">•</span>
        <span className="text-gray-300">{children}</span>
    </li>
);

const getProximityIndicator = (distance: number): { color: string; label: string } => {
  if (distance < 5000) {
    return { color: 'bg-green-500', label: 'Close Proximity (< 5,000km)' };
  }
  if (distance < 10000) {
    return { color: 'bg-yellow-500', label: 'Medium Proximity (5,000km - 10,000km)' };
  }
  return { color: 'bg-red-500', label: 'Far Proximity (> 10,000km)' };
};

const AnalyzeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const SupplierIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
);

const PopularityIndicator: React.FC<{ level: number }> = ({ level }) => {
    const popularity = 5 - level;
    return (
        <div className="flex items-center space-x-1" title={`Relative Popularity: ${popularity}/5`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={`h-2 rounded-full transition-all ${i < popularity ? 'bg-purple-400 w-3' : 'bg-gray-600 w-2'}`}></span>
            ))}
        </div>
    );
};


const CountryCard: React.FC<CountryCardProps> = ({ country, onAnalyze, onFindProspects, closestCountryNames }) => {
  const distance = country.distance ?? 0;
  const { color: indicatorColor, label: indicatorLabel } = getProximityIndicator(distance);
  const isClosest = closestCountryNames.has(country.name);

  return (
    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-indigo-500 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10 flex flex-col h-full">
      <div className="flex justify-between items-start mb-1">
        <h3 className="text-xl font-bold text-white pr-2">{country.name}</h3>
        <span
          className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${indicatorColor}`}
          title={indicatorLabel}
        ></span>
      </div>
      <p className="text-xs text-gray-500 mb-4">~{Math.round(distance).toLocaleString()} km from Canada</p>
      
      <div className="space-y-4 flex-grow">
        <h4 className="font-semibold text-indigo-300 mb-3 border-b border-gray-700 pb-2">Top Trending Niches</h4>
        {country.trendingNiches?.map((niche, index) => (
          <div key={niche.name} className="mt-3">
            <div className="flex items-center justify-between">
                <h5 className="font-semibold text-white">{niche.name}</h5>
                <PopularityIndicator level={index} />
            </div>
            <p className="text-sm text-gray-400 italic my-1">"{niche.description}"</p>
            <ul className="space-y-1 text-sm pl-2">
              {niche.products.map((product) => <ListItem key={product}>{product}</ListItem>)}
            </ul>
            {isClosest && (
                <div className="mt-3">
                    <button
                        onClick={() => onFindProspects(country.name, niche)}
                        className="w-full flex items-center justify-center px-3 py-1.5 bg-purple-600/20 text-purple-300 font-semibold rounded-lg hover:bg-purple-600/40 hover:text-purple-200 transition-colors text-xs"
                    >
                        <SupplierIcon className="w-4 h-4 mr-2" />
                        Find Suppliers
                    </button>
                </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4">
        <button
          onClick={() => onAnalyze(country.name)}
          className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600/20 text-indigo-300 font-semibold rounded-lg hover:bg-indigo-600/40 hover:text-indigo-200 transition-colors text-sm"
        >
          <AnalyzeIcon className="w-4 h-4 mr-2" />
          Analyze Top Products
        </button>
      </div>
    </div>
  );
};

export default CountryCard;
