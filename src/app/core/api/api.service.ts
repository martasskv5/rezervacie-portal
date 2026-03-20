import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Property {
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
    slug: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
    private http = inject(HttpClient);

    getProperty(slug: string): Observable<Property> {
        return this.http.get<Property>(`/api/Data/${slug}/properties`);
    }
}

