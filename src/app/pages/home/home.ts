
import { Component, ViewChild } from '@angular/core';
import { PopularPlacesComponent } from './components/popular-places/popular-places';
import { HeroSearchComponent } from './components/hero-search/hero-search';
import { FeaturedAccommodationsComponent } from './components/featured-accommodations/featured-accommodations';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { NbLayoutModule } from '@nebular/theme';

@Component({
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [PopularPlacesComponent, HeroSearchComponent, FeaturedAccommodationsComponent, NbLayoutModule, TranslatePipe]
})
export class HomeComponent {

  @ViewChild('places') placesComponent!: PopularPlacesComponent;

  onTypeChange(type: string) {
    this.placesComponent.filterByType(type);
  }
}
