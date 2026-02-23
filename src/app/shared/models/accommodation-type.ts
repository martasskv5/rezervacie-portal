export type AccommodationType =
  | 'hotel'
  | 'chata'
  | 'dom'
  | 'apartman';

export interface Accommodation {
  id?: string | number;
  type?: AccommodationType;
  name?: string;
  img?: string; // main image url
  image?: string;
  location?: string; // human readable location
  city?: string;
  price?: number; // price per person or per night
  priceFrom?: number;
  badge?: string; // e.g. 'TOP' or 'Akcia'
  // Detail page properties
  description?: string;
  rating?: number;
  ratingText?: string;
  beds?: number;
  rooms?: number;
  bathrooms?: number;
  amenities?: string[];
  photos?: string[];
}
