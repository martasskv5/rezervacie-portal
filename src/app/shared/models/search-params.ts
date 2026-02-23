import { AccommodationType } from './accommodation-type';

export interface SearchParams {
  location?: string;
  dateFrom?: string;
  dateTo?: string;
  guests?: number;
  type?: AccommodationType;
}

export default SearchParams;
