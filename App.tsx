import React, { useState, useEffect, useCallback } from 'react';
// FIX: Import Continent type.
import { Continent, ContinentWithDistance, ProductProspect, Niche } from './types';
import { fetchProductNicheData, fetchTopQueriedProducts, fetchDropshippingProspects } from './services/geminiService';
import { calculateDistance } from './utils/geo';
import { CANADA_COORDS } from './constants';
import Header from './components/Header';
import ProductNicheExplorer from './components/ProductNicheExplorer';
import Chatbot from './components/Chatbot';
import ProductQueryModal from './components/ProductQueryModal';
import DropshippingProspectsModal from './components/DropshippingProspectsModal';


const App: React.FC = () => {
  const [data, setData] = useState<ContinentWithDistance[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [closestCountryNames, setClosestCountryNames] = useState<Set<string>>(new Set());

  // Product Query Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [topProducts, setTopProducts] = useState<string[] | null>(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  
  // Dropshipping Prospects Modal state
  const [isProspectsModalOpen, setIsProspectsModalOpen] = useState(false);
  const [selectedNicheInfo, setSelectedNicheInfo] = useState<{ countryName: string, niche: Niche } | null>(null);
  const [prospects, setProspects] = useState<ProductProspect[] | null>(null);
  const [isProspectsLoading, setIsProspectsLoading] = useState(false);
  const [prospectsError, setProspectsError] = useState<string | null>(null);


  // FIX: Changed parameter type from ContinentWithDistance[] to Continent[] to match the data from fetchProductNicheData.
  const processAndSortData = useCallback((continents: Continent[]): ContinentWithDistance[] => {
    const continentsWithDistances = continents.map(continent => {
      let minDistance = Infinity;
      const countriesWithDistances = continent.countries.map(country => {
        const distance = calculateDistance(
          CANADA_COORDS.lat,
          CANADA_COORDS.lon,
          country.latitude,
          country.longitude
        );
        if (distance < minDistance) {
          minDistance = distance;
        }
        return { ...country, distance };
      });

      // Sort countries within the continent by distance
      countriesWithDistances.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

      return {
        ...continent,
        distance: minDistance,
        countries: countriesWithDistances
      };
    });

    const asia = continentsWithDistances.find(c => c.name.toLowerCase() === 'asia');
    const otherContinents = continentsWithDistances.filter(c => c.name.toLowerCase() !== 'asia');

    otherContinents.sort((a, b) => a.distance - b.distance);

    return asia ? [...otherContinents, asia] : otherContinents;
  }, []);
  
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchProductNicheData();
      const sortedData = processAndSortData(result);
      setData(sortedData);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch market data. The AI might be busy, please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [processAndSortData]);

  useEffect(() => {
    if (data.length > 0) {
        const allCountries = data.flatMap(c => c.countries);
        allCountries.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
        const top3 = allCountries.slice(0, 3).map(c => c.name);
        setClosestCountryNames(new Set(top3));
    }
  }, [data]);

  const handleAnalyzeProducts = useCallback(async (countryName: string) => {
    setSelectedCountry(countryName);
    setIsModalOpen(true);
    setIsModalLoading(true);
    setModalError(null);
    setTopProducts(null);

    try {
      const products = await fetchTopQueriedProducts(countryName);
      setTopProducts(products);
    } catch (err) {
      console.error(err);
      setModalError('Failed to fetch top products. The AI might be busy, please try again.');
    } finally {
      setIsModalLoading(false);
    }
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
        setSelectedCountry(null);
        setTopProducts(null);
        setModalError(null);
    }, 300);
  };
  
  const handleRetryAnalysis = () => {
      if(selectedCountry) {
          handleAnalyzeProducts(selectedCountry);
      }
  }

  const handleFindProspects = useCallback(async (countryName: string, niche: Niche) => {
    setSelectedNicheInfo({ countryName, niche });
    setIsProspectsModalOpen(true);
    setIsProspectsLoading(true);
    setProspectsError(null);
    setProspects(null);

    try {
        const result = await fetchDropshippingProspects(countryName, niche.name, niche.products);
        setProspects(result);
    } catch (err) {
        console.error(err);
        setProspectsError('Failed to fetch supplier prospects. The AI might be busy, please try again.');
    } finally {
        setIsProspectsLoading(false);
    }
  }, []);

  const handleCloseProspectsModal = () => {
      setIsProspectsModalOpen(false);
      setTimeout(() => {
          setSelectedNicheInfo(null);
          setProspects(null);
          setProspectsError(null);
      }, 300);
  };

  const handleRetryProspects = () => {
      if (selectedNicheInfo) {
          handleFindProspects(selectedNicheInfo.countryName, selectedNicheInfo.niche);
      }
  };
  
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)]">
            <div className="text-xl text-indigo-400">Loading...</div>
            <p className="mt-4 text-lg text-gray-400">AI is scanning global markets...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center">
            <p className="text-xl text-red-400">{error}</p>
            <button
              onClick={loadData}
              className="mt-6 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-500 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <ProductNicheExplorer 
            continents={data} 
            onAnalyze={handleAnalyzeProducts}
            onFindProspects={handleFindProspects}
            closestCountryNames={closestCountryNames}
          />
        )}
      </main>
      <Chatbot />
      <ProductQueryModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        countryName={selectedCountry}
        products={topProducts}
        isLoading={isModalLoading}
        error={modalError}
        onRetry={handleRetryAnalysis}
      />
      <DropshippingProspectsModal
        isOpen={isProspectsModalOpen}
        onClose={handleCloseProspectsModal}
        nicheInfo={selectedNicheInfo}
        prospects={prospects}
        isLoading={isProspectsLoading}
        error={prospectsError}
        onRetry={handleRetryProspects}
      />
    </div>
  );
};

export default App;