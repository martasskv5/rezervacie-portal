import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Api } from '@core/api/api.service';
import { SearchResult } from '../../shared/models/SearchResult';
import { HeroSearchComponent } from '../home/components/hero-search/hero-search';

@Component({
  standalone: true,
  selector: 'app-search',
  imports: [CommonModule, RouterLink, HeroSearchComponent],
  templateUrl: './search.html',
  styleUrls: ['./search.scss']
})
export class SearchComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(Api);

  items: SearchResult[] = [];
  sortedItems: SearchResult[] = [];
  sortMode: 'top' | 'best' | 'cheapest' | 'capacity' = 'top';
  totalCount = 0;
  loading = false;
  destination = '';
  checkIn = '';
  checkOut = '';
  adults = 2;
  children = 0;
  page = 1;
  pageSize = 10;
  totalPages = 1;

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(queryParamMap => {
      this.destination = queryParamMap.get('destination') ?? '';
      this.checkIn = queryParamMap.get('checkIn') ?? '';
      this.checkOut = queryParamMap.get('checkOut') ?? '';
      this.adults = Number(queryParamMap.get('adults') ?? '2');
      this.children = Number(queryParamMap.get('children') ?? '0');
      this.page = Number(queryParamMap.get('page') ?? '1');
      this.fetch();
    });
  }

  fetch() {
    this.loading = true;
    this.api.search({
      destination: this.destination,
      checkIn: this.checkIn,
      checkOut: this.checkOut,
      adults: this.adults || undefined,
      children: this.children || undefined,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: res => {
        this.totalCount = res.totalCount;
        this.items = res.items;
        this.totalPages = Math.max(1, Math.ceil(res.totalCount / this.pageSize));
        this.applySort();
        this.loading = false;
      },
      error: err => {
        console.error('Search error', err);
        this.loading = false;
      }
    });
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.page) {
      return;
    }

    this.page = page;
    history.replaceState(null, '', this.buildUrlWithPage(page));
    this.fetch();
  }

  setSortMode(mode: 'top' | 'best' | 'cheapest' | 'capacity') {
    if (this.sortMode === mode) {
      return;
    }

    this.sortMode = mode;
    this.applySort();
  }

  private applySort() {
    const items = [...this.items];

    switch (this.sortMode) {
      case 'cheapest':
        this.sortedItems = items.sort((a, b) => (a.pricePerNight ?? 0) - (b.pricePerNight ?? 0));
        break;
      case 'capacity':
        this.sortedItems = items.sort((a, b) => (b.maxGuests ?? 0) - (a.maxGuests ?? 0));
        break;
      case 'best':
        this.sortedItems = items.sort((a, b) => {
          const aTitle = a.title?.toLowerCase() ?? '';
          const bTitle = b.title?.toLowerCase() ?? '';
          return aTitle.localeCompare(bTitle);
        });
        break;
      default:
        this.sortedItems = items;
        break;
    }
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  private buildUrlWithPage(page: number) {
    const params = new URLSearchParams();
    if (this.destination) params.set('destination', this.destination);
    if (this.checkIn) params.set('checkIn', this.checkIn);
    if (this.checkOut) params.set('checkOut', this.checkOut);
    params.set('adults', String(this.adults));
    params.set('children', String(this.children));
    params.set('page', String(page));
    return `${window.location.pathname}?${params.toString()}`;
  }
}
