import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AccommodationService } from '@shared/services/accommodation.service';
import { Accommodation } from '@shared/models/accommodation-type';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

type LocationEntry = {
  name: string;
  count: number;
};

@Component({
  standalone: true,
  selector: 'app-locations',
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './locations.html',
  styleUrls: ['./locations.scss']
})
export class LocationsComponent implements OnInit {
  private readonly accommodationService = inject(AccommodationService);

  places: LocationEntry[] = [];
  loading = true;
  error = false;

  ngOnInit(): void {
    this.accommodationService.getFeaturedAccommodations().subscribe({
      next: (accommodations) => {
        this.places = this.buildPlaces(accommodations);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  private buildPlaces(accommodations: Accommodation[]): LocationEntry[] {
    const counts = new Map<string, LocationEntry>();

    accommodations.forEach((item) => {
      const rawPlace = this.getPlaceLabel(item);
      if (!rawPlace) {
        return;
      }

      const key = rawPlace.toLowerCase();
      const existing = counts.get(key);

      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { name: rawPlace, count: 1 });
      }
    });

    return Array.from(counts.values()).sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  }

  private getPlaceLabel(item: Accommodation): string {
    const place = item.city?.trim() || item.location?.trim() || '';
    return place.split(',')[0].trim();
  }
}
