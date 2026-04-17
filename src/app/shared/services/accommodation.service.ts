import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { Api } from '@core/api/api.service';
import { Accommodation } from '@shared/models/accommodation-type';
import { GetImages } from '@shared/models/GetImages';
import { GetProperty } from '@shared/models/GetProperty';
import { SearchParams } from '@shared/models/search-params';

@Injectable({ providedIn: 'root' })
export class AccommodationService {
  private readonly api = inject(Api);

  search(params: SearchParams): Observable<Accommodation[]> {
    void params;
    return of([]);
  }

  getFeaturedAccommodations(): Observable<Accommodation[]> {
    return forkJoin({
      property: this.api.getProperty('chalupa-chotar'),
      images: this.api.getImages('chalupa-chotar').pipe(catchError(() => of([] as GetImages[]))),
    }).pipe(
      map(({ property, images }) => [this.mapPropertyToAccommodation(property, images)]),
      catchError(() => of([this.getFallbackChotar()]))
    );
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
