import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-popular-places',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './popular-places.html',
  styleUrls: ['./popular-places.scss']
})
export class PopularPlacesComponent {

  allPlaces = [
    { name: 'Štúrovo', count: 73, img: '/assets/sturovo.jpg', type: 'hotel' },
    { name: 'Demänovská Dolina', count: 77, img: '/assets/demanovska.jpg', type: 'chata' },
    { name: 'Donovaly', count: 55, img: '/assets/donovaly.jpg', type: 'hotel' }
  ];

  places = [...this.allPlaces];

  filterByType(type: string) {
    this.places = this.allPlaces.filter(p => p.type === type);
  }
}
