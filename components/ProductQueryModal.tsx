import React from 'react';

interface ProductQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  countryName: string | null;
  products: string[] | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const ProductQueryModal: React.FC<ProductQueryModalProps> = ({
  isOpen,
  onClose,
  countryName,
  products,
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
                <span className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                <span className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                <span className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse"></span>
            </div>
          <p className="mt-4 text-lg text-gray-300">Gemini is analyzing real-time search trends...</p>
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
            Retry Analysis
          </button>
        </div>
      );
    }

    if (products) {
      return (
        <>
            <ul className="space-y-3">
            {products.map((product, index) => (
                <li key={index} className="flex items-center bg-gray-700/50 p-3 rounded-md">
                <span className="text-indigo-400 font-bold mr-3">{index + 1}.</span>
                <span className="text-gray-200">{product}</span>
                </li>
            ))}
            </ul>
            <p className="text-xs text-gray-500 mt-6 text-center">
                Data sourced from real-time Google Search trends via Gemini.
            </p>
        </>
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
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700/60 shadow-2xl w-full max-w-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          aria-label="Close modal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h2 className="text-2xl font-bold text-white mb-6">
          Top Searched Products in <span className="text-indigo-400">{countryName}</span>
        </h2>
        <div>{renderContent()}</div>
      </div>
    </div>
  );
};

export default ProductQueryModal;
