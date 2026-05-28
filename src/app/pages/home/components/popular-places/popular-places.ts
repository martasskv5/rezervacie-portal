import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { Accommodation } from '@shared/models/accommodation-type';
import { AccommodationService } from '@shared/services/accommodation.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

type PopularPlaceConfig = {
  name: string;
  image: string;
  type: string;
  fallbackCount: number;
  matchTerms: string[];
};

type PopularPlaceCard = PopularPlaceConfig & {
  count: number;
  layoutClass: string;
};

const PAGE_SIZE = 6;
const PAGE_LAYOUT_CLASSES = ['card-large', 'card-tall', 'card-tall', 'card-square', 'card-square', 'card-wide'];

@Component({
  selector: 'app-popular-places',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './popular-places.html',
  styleUrls: ['./popular-places.scss']
})
export class PopularPlacesComponent implements OnInit {
  private readonly accommodationService = inject(AccommodationService);
  private readonly router = inject(Router);

  private readonly placeConfigs: PopularPlaceConfig[] = [
    {
      name: 'Liptov',
      image: '/liptov.jpg',
      type: 'hotel',
      fallbackCount: 808,
      matchTerms: ['liptov', 'liptovsky', 'besenova', 'jasna', 'ruzomberok', 'tatralandia']
    },
    {
      name: 'Tatry',
      image: '/tatry.jpg',
      type: 'chata',
      fallbackCount: 603,
      matchTerms: ['tatry', 'strbske', 'strbske pleso', 'tatranska', 'tatranska lomnica']
    },
    {
      name: 'Zuberec',
      image: '/zuberec.jpg',
      type: 'apartman',
      fallbackCount: 552,
      matchTerms: ['vysoke tatry', 'smokovec', 'stary smokovec', 'tatranska lomnica', 'poprad']
    },
    {
      name: 'Spiš',
      image: '/spis.jpg',
      type: 'hotel',
      fallbackCount: 802,
      matchTerms: ['nizke tatry', 'donovaly', 'chopok', 'myto pod dumbierom', 'tale']
    },
    {
      name: 'Orava',
      image: '/orava.jpg',
      type: 'dom',
      fallbackCount: 768,
      matchTerms: ['orava', 'zuberec', 'namestovo', 'kubin', 'oravska']
    },
    {
      name: 'Terchová',
      image: '/terchova.jpg',
      type: 'chata',
      fallbackCount: 180,
      matchTerms: ['terchova', 'zazriva', 'zabia', 'vratna', 'malá fatra']
    },
    {
      name: 'Banská Štiavnica',
      image: '/banska-stiavnica.jpg',
      type: 'apartman',
      fallbackCount: 214,
      matchTerms: ['banska stiavnica', 'stiavnica']
    },
    {
      name: 'Pieniny',
      image: '/pieniny.jpg',
      type: 'chata',
      fallbackCount: 146,
      matchTerms: ['pieniny', 'cerveny klastor', 'stara lubovna']
    },
    {
      name: 'Podhájska',
      image: '/podhajska.jpg',
      type: 'chata',
      fallbackCount: 146,
      matchTerms: ['pieniny', 'cerveny klastor', 'stara lubovna']
    },
    {
      name: 'Oščadnica',
      image: '/oscadnica.jpg',
      type: 'chata',
      fallbackCount: 180,
      matchTerms: ['slovensky raj', 'hrabusice', 'dedinky', 'spisska nova ves', 'cingov']
    },
    {
      name: 'Stará Lesná',
      image: '/lesna.jpg',
      type: 'chata',
      fallbackCount: 180,
      matchTerms: ['slovensky raj', 'hrabusice', 'dedinky', 'spisska nova ves', 'cingov']
    },
    {
      name: 'Slovenský Raj',
      image: '/raj.jpg',
      type: 'chata',
      fallbackCount: 180,
      matchTerms: ['slovensky raj', 'hrabusice', 'dedinky', 'spisska nova ves', 'cingov']
    },
  ];

  private filteredConfigs = [...this.placeConfigs];
  private allAccommodations: Accommodation[] = [];

  visiblePlaces: PopularPlaceCard[] = this.placeConfigs.slice(0, PAGE_SIZE).map((place, index) => ({
    ...place,
    count: 0,
    layoutClass: PAGE_LAYOUT_CLASSES[index] ?? 'card-square'
  }));
  totalPages = Math.max(1, Math.ceil(this.placeConfigs.length / PAGE_SIZE));
  pageIndex = 0;

  ngOnInit(): void {
    this.accommodationService.getFeaturedAccommodations()
      .subscribe(accommodations => {
        this.allAccommodations = accommodations;
        this.rebuildVisiblePlaces();
      });

    this.rebuildVisiblePlaces();
  }

  goToAllLocations(): void {
    this.router.navigate(['/locations']);
  }

  filterByType(type: string) {
    this.filteredConfigs = type ? this.placeConfigs.filter(place => place.type === type) : [...this.placeConfigs];
    this.pageIndex = 0;
    this.rebuildVisiblePlaces();
  }

  previousPage() {
    if (this.totalPages <= 1) {
      return;
    }

    this.pageIndex = this.pageIndex === 0 ? this.totalPages - 1 : this.pageIndex - 1;
    this.rebuildVisiblePlaces();
  }

  nextPage() {
    if (this.totalPages <= 1) {
      return;
    }

    this.pageIndex = this.pageIndex === this.totalPages - 1 ? 0 : this.pageIndex + 1;
    this.rebuildVisiblePlaces();
  }

  goToPage(index: number) {
    this.pageIndex = index;
    this.rebuildVisiblePlaces();
  }

  get pageDots(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }

  private rebuildVisiblePlaces() {
    const total = this.filteredConfigs.length;
    this.totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    if (this.pageIndex >= this.totalPages) {
      this.pageIndex = 0;
    }

    const start = this.pageIndex * PAGE_SIZE;
    const pagePlaces = this.filteredConfigs.slice(start, start + PAGE_SIZE);

    this.visiblePlaces = pagePlaces.map((place, index) => ({
      ...place,
      count: this.getAccommodationCount(place),
      layoutClass: PAGE_LAYOUT_CLASSES[index] ?? 'card-square'
    }));
  }

  private getAccommodationCount(place: PopularPlaceConfig): number {
    return this.allAccommodations.filter(accommodation => this.matchesPlace(place, accommodation)).length;
  }

  goToLocation(place: PopularPlaceCard) {
    this.router.navigate(['/search'], { queryParams: { destination: place.name } });
  }

  private matchesPlace(place: PopularPlaceConfig, accommodation: Accommodation): boolean {
    const haystack = [
      accommodation.location,
      accommodation.city,
      accommodation.name,
      accommodation.description
    ]
      .filter(Boolean)
      .join(' ');

    const normalizedHaystack = this.normalizeString(haystack);
    const normalizedName = this.normalizeString(place.name);

    return place.matchTerms.some(term => normalizedHaystack.includes(this.normalizeString(term)))
      || normalizedHaystack.includes(normalizedName);
  }

  private normalizeString(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }
}
