export interface GetProperty {
    id: string;
    ownerId: string;
    title: string;
    description: string;
    pricePerNight: number;
    maxGuests: number;
    city: string;
    address: string;
    latitude: number;
    longitude: number;
    isActive: boolean;
    createdAt: string;
    slug: string;
}