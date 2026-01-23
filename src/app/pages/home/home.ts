import { Component, ViewChild } from '@angular/core';
import { PopularPlacesComponent } from './components/popular-places/popular-places';

@Component({
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [PopularPlacesComponent] // 👈 DÔLEŽITÉ
})
export class HomeComponent {

  @ViewChild('places') placesComponent!: PopularPlacesComponent;

  onTypeChange(type: string) {
    this.placesComponent.filterByType(type);
  }
}
