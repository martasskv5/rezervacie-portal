import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { TranslatePipe } from '@shared/i18n/translate.pipe';

@Component({
  selector: 'app-popular-places',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './popular-places.html',
  styleUrls: ['./popular-places.scss']
})
export class PopularPlacesComponent {
  allPlaces = [
    { name: 'Štúrovo', count: 73, img: '', type: 'hotel' },
    { name: 'Demänovská Dolina', count: 77, img: 'demanovska.jpg', type: 'chata' },
    { name: 'Donovaly', count: 55, img: 'donovaly.jpg', type: 'hotel' }
  ];

  places = [...this.allPlaces];

  filterByType(type: string) {
    this.places = this.allPlaces.filter(p => p.type === type);
  }
}
