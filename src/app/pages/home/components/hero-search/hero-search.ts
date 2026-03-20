import { Component, EventEmitter, Output } from '@angular/core';
import { NbButtonModule } from '@nebular/theme';
import { AccommodationType } from '@shared/models/accommodation-type';

@Component({
  selector: 'app-hero-search',
  standalone: true,
  imports: [NbButtonModule],
  templateUrl: './hero-search.html',
  styleUrls: ['./hero-search.scss']
})
export class HeroSearchComponent {

  @Output() typeChange = new EventEmitter<AccommodationType | ''>();

  onTypeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as AccommodationType;
    this.typeChange.emit(value);
  }
}
