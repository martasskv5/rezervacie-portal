import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, inject } from '@angular/core';
import { NbButtonModule, NbIconModule } from '@nebular/theme';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Accommodation, AccommodationType } from '@shared/models/accommodation-type';
import { AccommodationService } from '@shared/services/accommodation.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';
import { Api } from '@core/api/api.service';

@Component({
  selector: 'app-hero-search',
  standalone: true,
  imports: [CommonModule, NbButtonModule, NbIconModule, FormsModule, TranslatePipe],
  templateUrl: './hero-search.html',
  styleUrls: ['./hero-search.scss']
})
export class HeroSearchComponent implements OnInit, OnChanges {
  @Output() typeChange = new EventEmitter<AccommodationType | ''>();

  @Input() initialDestination = '';
  @Input() initialCheckIn = '';
  @Input() initialCheckOut = '';
  @Input() initialAdults = 2;
  @Input() initialChildren = 0;
  @Input() plain = false;

  // form model
  destination = '';
  checkIn = '';
  checkOut = '';
  adults = 2;
  children = 0;
  pets = false;
  bedrooms = 0;
  bathrooms = 0;
  entirePlace = false;
  datePickerOpen = false;
  guestPickerOpen = false;
  destinationSuggestionsOpen = false;
  locationSuggestions: string[] = [];
  filteredLocationSuggestions: string[] = [];

  resultCount: number | null = null;

  private api = inject(Api);
  private router = inject(Router);
  private elementRef = inject(ElementRef<HTMLElement>);
  private accommodationService = inject(AccommodationService);

  onTypeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as AccommodationType;
    this.typeChange.emit(value);
  }

  toggleDatePicker(event: Event) {
    event.stopPropagation();
    this.datePickerOpen = !this.datePickerOpen;
    this.guestPickerOpen = false;
  }

  toggleGuestPicker(event: Event) {
    event.stopPropagation();
    this.guestPickerOpen = !this.guestPickerOpen;
    this.datePickerOpen = false;
  }

  selectDateRange() {
    this.datePickerOpen = false;
  }

  clearDates() {
    this.checkIn = '';
    this.checkOut = '';
    this.datePickerOpen = false;
  }

  increment(field: 'adults' | 'children' | 'bedrooms' | 'bathrooms') {
    this[field] = this[field] + 1;
  }

  decrement(field: 'adults' | 'children' | 'bedrooms' | 'bathrooms') {
    if (this[field] > 0) {
      this[field] = this[field] - 1;
    }
  }

  clearGuestFilters() {
    this.adults = 2;
    this.children = 0;
    this.pets = false;
    this.bedrooms = 0;
    this.bathrooms = 0;
    this.entirePlace = false;
  }

  applyGuestPicker() {
    this.guestPickerOpen = false;
  }

  ngOnInit() {
    this.applyInitialInputs();
    this.loadLocationSuggestions();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes['initialDestination'] ||
      changes['initialCheckIn'] ||
      changes['initialCheckOut'] ||
      changes['initialAdults'] ||
      changes['initialChildren']
    ) {
      this.applyInitialInputs();
    }
  }

  private applyInitialInputs() {
    this.destination = this.initialDestination || this.destination;
    this.checkIn = this.initialCheckIn || this.checkIn;
    this.checkOut = this.initialCheckOut || this.checkOut;
    this.adults = this.initialAdults ?? this.adults;
    this.children = this.initialChildren ?? this.children;
  }

  openDestinationDropdown(event: Event) {
    event.stopPropagation();
    this.loadLocationSuggestions();
    this.destinationSuggestionsOpen = true;
    this.datePickerOpen = false;
    this.guestPickerOpen = false;
  }

  private loadLocationSuggestions() {
    this.accommodationService.getFeaturedAccommodations().subscribe((accommodations) => {
      this.locationSuggestions = this.buildLocationSuggestions(accommodations);
      this.filteredLocationSuggestions = [...this.locationSuggestions];
    });
  }

  onDestinationInput(value: string) {
    this.destination = value;
    const query = value.trim().toLowerCase();
    if (!query) {
      this.filteredLocationSuggestions = [...this.locationSuggestions];
      return;
    }

    this.filteredLocationSuggestions = this.locationSuggestions.filter((suggestion) =>
      suggestion.toLowerCase().includes(query)
    );
  }

  selectDestination(location: string) {
    this.destination = location;
    this.destinationSuggestionsOpen = false;
  }

  clearDestination() {
    this.destination = '';
    this.filteredLocationSuggestions = [...this.locationSuggestions];
  }

  private buildLocationSuggestions(accommodations: Accommodation[]): string[] {
    const frequency = new Map<string, number>();

    accommodations.forEach((item) => {
      const rawValue = item.city?.trim() || item.location?.trim() || '';
      if (!rawValue) {
        return;
      }

      const label = rawValue.split(',')[0].trim();
      if (!label) {
        return;
      }

      frequency.set(label, (frequency.get(label) ?? 0) + 1);
    });

    return Array.from(frequency.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'sk'))
      .map(([label]) => label);
  }

  get dateRangeLabel() {
    return this.checkIn && this.checkOut
      ? `${this.formatDate(this.checkIn)} – ${this.formatDate(this.checkOut)}`
      : '';
  }

  formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return `${date.getDate().toString().padStart(2, '0')}. ${(
      date.getMonth() + 1
    ).toString().padStart(2, '0')}. ${date.getFullYear()}`;
  }

  onCheckInChange(value: string) {
    this.checkIn = value;
    if (this.checkOut && new Date(this.checkOut) < new Date(this.checkIn)) {
      this.checkOut = this.checkIn;
    }
  }

  onCheckOutChange(value: string) {
    this.checkOut = value;
    if (this.checkIn && new Date(this.checkOut) < new Date(this.checkIn)) {
      this.checkIn = this.checkOut;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.datePickerOpen && !this.guestPickerOpen) {
      return;
    }

    const target = event.target as Node;
    if (!this.elementRef.nativeElement.contains(target)) {
      this.datePickerOpen = false;
      this.guestPickerOpen = false;
    }
  }

  async onSearch() {
    const queryParams: any = {};
    if (this.destination) queryParams.destination = this.destination;
    if (this.checkIn) queryParams.checkIn = this.checkIn;
    if (this.checkOut) queryParams.checkOut = this.checkOut;
    if (this.adults != null) queryParams.adults = this.adults;
    if (this.children != null) queryParams.children = this.children;

    const query = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });

    await this.router.navigateByUrl(`/search?${query.toString()}`);
  }
}
