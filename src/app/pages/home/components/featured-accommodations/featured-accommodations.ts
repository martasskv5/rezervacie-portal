import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { Accommodation } from '../../../../shared/models/accommodation-type';
import { SearchParams } from '../../../../shared/models/search-params';
import { AccommodationService } from '../../../../shared/services/accommodation.service';





@Component({
  selector: 'app-featured-accommodations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: 'featured-accommodations.html',
  styleUrls: ['./featured-accommodations.scss']
})
export class FeaturedAccommodationsComponent implements OnInit, OnChanges {
  @Input() filters?: SearchParams | null;

  accommodations$!: Observable<Accommodation[]>;

  constructor(private svc: AccommodationService) {}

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
}