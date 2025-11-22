import React from 'react';
import { ProductProspect, Niche } from '../types';

interface DropshippingProspectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  nicheInfo: { countryName: string; niche: Niche } | null;
  prospects: ProductProspect[] | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const LinkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
);

const DropshippingProspectsModal: React.FC<DropshippingProspectsModalProps> = ({
  isOpen,
  onClose,
  nicheInfo,
  prospects,
  isLoading,
  error,
  onRetry,
}) => {
  if (!isOpen) return null;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center py-8">
            <div className="flex items-center justify-center space-x-2">
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></span>
            </div>
          <p className="mt-4 text-lg text-gray-300">Gemini is searching for suppliers...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-8">
          <p className="text-lg text-red-400">{error}</p>
          <button
            onClick={onRetry}
            className="mt-6 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-500 transition-colors"
          >
            Retry Search
          </button>
        </div>
      );
    }

    if (prospects) {
      return (
        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
            {prospects.map((prospect, index) => (
                <div key={index}>
                    <h4 className="font-bold text-lg text-indigo-300 mb-2">{prospect.productName}</h4>
                    <div className="space-y-3">
                        {prospect.suppliers.map((supplier, sIndex) => (
                            <div key={sIndex} className="bg-gray-700/50 p-3 rounded-md border border-gray-600">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold text-white">{supplier.name}</p>
                                    <a 
                                        href={supplier.website} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center text-sm text-purple-400 hover:text-purple-300 transition-colors"
                                    >
                                        Visit
                                        <LinkIcon className="w-4 h-4 ml-1" />
                                    </a>
                                </div>
                                <p className="text-sm text-gray-400 mt-1 italic">"{supplier.notes}"</p>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            <p className="text-xs text-gray-500 pt-4 text-center">
                Data sourced from real-time Google Search trends via Gemini. Always perform due diligence on suppliers.
            </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 z-30 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700/60 shadow-2xl w-full max-w-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          aria-label="Close modal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h2 className="text-2xl font-bold text-white mb-2">
          Supplier Prospects for <span className="text-purple-400">{nicheInfo?.niche.name}</span>
        </h2>
        <p className="text-sm text-gray-400 mb-6">in {nicheInfo?.countryName}</p>
        <div>{renderContent()}</div>
      </div>
    </div>
  );
};

export default DropshippingProspectsModal;
