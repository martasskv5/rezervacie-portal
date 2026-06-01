import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { GetProperty } from '@shared/models/GetProperty';
import { GetImages } from '@shared/models/GetImages';
import { GetAminities } from '@shared/models/GetAminities';
import { CreateReservation } from '@shared/models/CreateReservation';
import { SearchResult } from '@shared/models/SearchResult';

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
    getMenuRegions() {
        return this.http.get<string[]>(`${this.apiUrl}/menu/regions`);
    }
    getAminities(slug: string) {
        return this.http.get<GetAminities[]>(`${this.apiUrl}/Data/${slug}/amenities`);
    }

    createReservation(slug:string, reservation: CreateReservation) {
        return this.http.post(`${this.apiUrl}/Reservations/${slug}/create`, reservation);
    }

    search(params: { destination?: string; checkIn?: string; checkOut?: string; adults?: number; children?: number; page?: number; pageSize?: number }) {
        const httpParams: any = {};
        if (params.destination) httpParams.destination = params.destination;
        if (params.checkIn) httpParams.checkIn = params.checkIn;
        if (params.checkOut) httpParams.checkOut = params.checkOut;
        if (params.adults != null) httpParams.adults = params.adults.toString();
        if (params.children != null) httpParams.children = params.children.toString();
        if (params.page != null) httpParams.page = params.page.toString();
        if (params.pageSize != null) httpParams.pageSize = params.pageSize.toString();

            return this.http.get<{ totalCount: number; items: SearchResult[] }>(`${this.apiUrl}/Search`, { params: httpParams });
    }

}
