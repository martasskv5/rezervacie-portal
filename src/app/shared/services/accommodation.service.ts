import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Accommodation, AccommodationType } from '@shared/models/accommodation-type';
import { SearchParams } from '@shared/models/search-params';

@Injectable({ providedIn: 'root' })
export class AccommodationService {
  constructor() {}

  search(params: SearchParams): Observable<Accommodation[]> {
    // TODO: implement actual API call; return mock empty array for now
    return of([]);
  }

  getFeaturedAccommodations(): Observable<Accommodation[]> {
    // Return some mocked featured accommodations so UI renders nicely.
    const items: Accommodation[] = [
      {
        id: 1,
        type: 'chata',
        name: 'Chata pri lese',
        img: 'https://source.unsplash.com/800x533/?cabin,forest',
        location: 'Liptov',
        priceFrom: 45,
        badge: 'TOP'
      },
      {
        id: 2,
        type: 'hotel',
        name: 'Hotel Panorama',
        img: 'https://source.unsplash.com/800x533/?hotel,mountain',
        location: 'Vysoké Tatry',
        priceFrom: 60,
        badge: 'Akcia'
      },
      {
        id: 3,
        type: 'apartman',
        name: 'Apartmán pri jazere',
        img: 'https://source.unsplash.com/800x533/?lake,cabin',
        location: 'Donovaly',
        priceFrom: 35
      }
    ];

    return of(items);
  }
}
