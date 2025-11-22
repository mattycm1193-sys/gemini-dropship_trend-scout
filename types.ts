export interface Niche {
  name: string;
  description: string;
  products: string[];
}

export interface Country {
  name: string;
  capital: string;
  latitude: number;
  longitude: number;
  trendingNiches: Niche[];
}

export interface CountryWithDistance extends Country {
    distance?: number;
}

export interface Continent {
  name: string;
  countries: CountryWithDistance[];
}

export interface ContinentWithDistance extends Continent {
  distance: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Supplier {
  name: string;
  website: string;
  notes: string;
}

export interface ProductProspect {
  productName: string;
  suppliers: Supplier[];
}
