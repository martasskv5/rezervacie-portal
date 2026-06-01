import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NbIconModule } from '@nebular/theme';
import { Observable } from 'rxjs';

import { FavoritesService } from '@core/services/favorites.service';
import { Accommodation } from '@shared/models/accommodation-type';
import { SearchParams } from '@shared/models/search-params';
import { AccommodationService } from '@shared/services/accommodation.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

@Component({
  selector: 'app-featured-accommodations',
  standalone: true,
  imports: [CommonModule, RouterModule, NbIconModule, TranslatePipe],
  templateUrl: 'featured-accommodations.html',
  styleUrls: ['./featured-accommodations.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeaturedAccommodationsComponent implements OnInit, OnChanges {
  @Input() filters?: SearchParams | null;

  private readonly svc = inject(AccommodationService);
  readonly favoritesService = inject(FavoritesService);

  accommodations$!: Observable<Accommodation[]>;

  ngOnInit(): void {
    this.load();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filters'] && !changes['filters'].firstChange) {
      this.load();
    }
  }

  private load() {
    if (this.filters) {
      this.accommodations$ = this.svc.search(this.filters);
    } else {
      this.accommodations$ = this.svc.getFeaturedAccommodations();
    }
  }

  isFavorite(accommodation: Accommodation): boolean {
    const id = accommodation.id;
    return id != null && this.favoritesService.isFavorite(String(id));
  }

  toggleFavorite(event: Event, accommodation: Accommodation): void {
    event.preventDefault();
    event.stopPropagation();

    if (accommodation.id == null) {
      return;
    }

    this.favoritesService.toggle({
      id: String(accommodation.id),
      title: accommodation.name,
      imageUrl: accommodation.img || accommodation.image || '/hero.jpg',
    });
  }
}
