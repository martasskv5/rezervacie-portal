export interface SearchResult {
    id: string;
    slug: string;
    title: string;
    city: string;
    address: string;
    pricePerNight: number;
    maxGuests: number;
    imageUrl?: string;
}
