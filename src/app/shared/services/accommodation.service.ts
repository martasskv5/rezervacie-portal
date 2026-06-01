import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { Api } from '@core/api/api.service';
import { Accommodation } from '@shared/models/accommodation-type';
import { SearchResult } from '@shared/models/SearchResult';
import { GetImages } from '@shared/models/GetImages';
import { GetProperty } from '@shared/models/GetProperty';
import { SearchParams } from '@shared/models/search-params';

@Injectable({ providedIn: 'root' })
export class AccommodationService {
  private readonly api = inject(Api);

  search(params: SearchParams): Observable<Accommodation[]> {
    return this.api.search({
      destination: params.location,
      checkIn: params.dateFrom,
      checkOut: params.dateTo,
      adults: params.guests,
      page: 1,
      pageSize: 1000,
    }).pipe(
      map((response) => response.items.map((item) => this.mapSearchResultToAccommodation(item))),
      catchError(() => of([]))
    );
  }

  getFeaturedAccommodations(): Observable<Accommodation[]> {
    return this.api.search({ page: 1, pageSize: 1000 }).pipe(
      map((response) => response.items.map((item) => this.mapSearchResultToAccommodation(item))),
      catchError(() => of([this.getFallbackChotar()]))
    );
  }

  private mapSearchResultToAccommodation(item: SearchResult): Accommodation {
    return {
      id: item.slug || item.id,
      name: item.title,
      img: item.imageUrl || 'https://source.unsplash.com/800x533/?cabin,forest',
      location: item.address || item.city || 'Slovensko',
      city: item.city,
      priceFrom: item.pricePerNight,
      beds: item.maxGuests,
      badge: undefined,
      description: undefined,
    };
  }

  private mapPropertyToAccommodation(property: GetProperty, images: GetImages[] = []): Accommodation {
    const primaryImage = images.find((image) => image.isPrimary)?.imageUrl ?? images[0]?.imageUrl;

    return {
      id: property.slug || property.id,
      type: 'chata',
      name: property.title || 'Chalupa Chotar',
      img: primaryImage || 'https://source.unsplash.com/800x533/?cabin,mountain',
      location: property.address || property.city || 'Slovensko',
      city: property.city,
      priceFrom: property.pricePerNight,
      badge: property.isActive ? 'TOP' : undefined,
      description: property.description,
    };
  }

  private getFallbackChotar(): Accommodation {
    return {
      id: 'chalupa-chotar',
      type: 'chata',
      name: 'Chalupa Chotar',
      img: 'https://source.unsplash.com/800x533/?cabin,mountain',
      location: 'Slovensko',
      priceFrom: 45,
      badge: 'TOP',
    };
  }
}
