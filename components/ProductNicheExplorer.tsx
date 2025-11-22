import React from 'react';
import { ContinentWithDistance, Niche } from '../types';
import ContinentCard from './ContinentCard';

interface ProductNicheExplorerProps {
  continents: ContinentWithDistance[];
  onAnalyze: (countryName: string) => void;
  onFindProspects: (countryName: string, niche: Niche) => void;
  closestCountryNames: Set<string>;
}

const ProductNicheExplorer: React.FC<ProductNicheExplorerProps> = ({ continents, onAnalyze, onFindProspects, closestCountryNames }) => {
  return (
    <div className="space-y-12">
      {continents.map((continent, index) => (
        <ContinentCard 
            key={continent.name} 
            continent={continent} 
            index={index} 
            onAnalyze={onAnalyze}
            onFindProspects={onFindProspects}
            closestCountryNames={closestCountryNames}
        />
      ))}
    </div>
  );
};

export default ProductNicheExplorer;
