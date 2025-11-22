import React from 'react';
import { ContinentWithDistance, Niche } from '../types';
import CountryCard from './CountryCard';

interface ContinentCardProps {
  continent: ContinentWithDistance;
  index: number;
  onAnalyze: (countryName: string) => void;
  onFindProspects: (countryName: string, niche: Niche) => void;
  closestCountryNames: Set<string>;
}

const ContinentCard: React.FC<ContinentCardProps> = ({ continent, index, onAnalyze, onFindProspects, closestCountryNames }) => {
  return (
    <section className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/60 shadow-lg backdrop-blur-sm">
      <div className="flex items-baseline mb-6">
         <span className="text-xl font-bold text-indigo-400 mr-3">{index + 1}.</span>
        <h2 className="text-3xl font-extrabold text-white">{continent.name}</h2>
        <span className="ml-4 text-sm text-gray-400">(Closest country ~{Math.round(continent.distance).toLocaleString()} km away)</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {continent.countries.map((country) => (
          <CountryCard 
            key={country.name} 
            country={country} 
            onAnalyze={onAnalyze}
            onFindProspects={onFindProspects}
            closestCountryNames={closestCountryNames} 
            />
        ))}
      </div>
    </section>
  );
};

export default ContinentCard;
