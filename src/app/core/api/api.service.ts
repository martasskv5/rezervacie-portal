import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { GetProperty } from '@shared/models/GetProperty';
import { GetImages } from '@shared/models/GetImages';
import { GetAminities } from '@shared/models/GetAminities';
import { CreateReservation } from '@shared/models/CreateReservation';

@Injectable({
  providedIn: 'root',
})
export class Api {
    private http = inject(HttpClient);
    apiUrl = '/api';

    getProperty(slug: string) {
        return this.http.get<GetProperty>(`${this.apiUrl}/Data/${slug}/properties`);
    }

    getImages(slug: string) {
        return this.http.get<GetImages[]>(`${this.apiUrl}/Data/${slug}/images`);
    }
    getAminities(slug: string) {
        return this.http.get<GetAminities[]>(`${this.apiUrl}/Data/${slug}/amenities`);
    }

    createReservation(slug:string, reservation: CreateReservation) {
        return this.http.post(`${this.apiUrl}/Reservations/${slug}/create`, reservation);
    }

}
