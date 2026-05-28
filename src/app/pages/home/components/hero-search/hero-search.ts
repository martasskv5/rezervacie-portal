import { Component, EventEmitter, Output, inject } from '@angular/core';
import { NbButtonModule, NbIconModule } from '@nebular/theme';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

import { AccommodationType } from '@shared/models/accommodation-type';
import { TranslatePipe } from '@shared/i18n/translate.pipe';
import { Api } from '@core/api/api.service';
@Component({
  selector: 'app-hero-search',
  standalone: true,
  imports: [CommonModule, NbButtonModule, NbIconModule, FormsModule, TranslatePipe],
  templateUrl: './hero-search.html',
  styleUrls: ['./hero-search.scss']
})
export class HeroSearchComponent {
  @Output() typeChange = new EventEmitter<AccommodationType | ''>();

  // form model
  destination = '';
  checkIn = '';
  checkOut = '';
  adults = 2;
  children = 0;

  resultCount: number | null = null;

  private api = inject(Api);
  private router = inject(Router);

  onTypeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as AccommodationType;
    this.typeChange.emit(value);
  }

  async onSearch() {
    // Navigate to the search results page with query params
    const queryParams: any = {};
    if (this.destination) queryParams.destination = this.destination;
    if (this.checkIn) queryParams.checkIn = this.checkIn;
    if (this.checkOut) queryParams.checkOut = this.checkOut;
    if (this.adults != null) queryParams.adults = this.adults;
    if (this.children != null) queryParams.children = this.children;

    this.router.navigate(['/search'], { queryParams });
  }
}
