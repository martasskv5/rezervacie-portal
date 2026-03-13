import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { GetProperty } from '@shared/models/GetProperty';

@Injectable({
  providedIn: 'root',
})
export class Api {
    private http = inject(HttpClient);
    apiUrl = '/api';

    getProperty(slug: string) {
        return this.http.get<GetProperty>(`${this.apiUrl}/Data/${slug}/properties`);
    }
  
}
