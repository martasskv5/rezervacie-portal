import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Accommodation } from '@shared/models/accommodation-type';
import { NbIconModule } from '@nebular/theme';

import { ApiService } from '@core/api/api.service';

@Component({
  selector: 'app-accommodation-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, NbIconModule],
  templateUrl: './accommodation-detail.html',
  styleUrls: ['./accommodation-detail.scss']
})
export class AccommodationDetailComponent implements OnInit {
  private apiService = inject(ApiService);


  accommodation: Accommodation | null = null;
  id: string | null = null;

  // Mock data for demo
  mockAccommodations: Record<string, Accommodation> = {
    '1': {
      id: '1',
      name: 'Chalúpkovo',
      location: 'Vysoké Tatry, Slovensko',
      city: 'Vysoké Tatry',
      price: 80,
      img: 'https://source.unsplash.com/1200x600/?cabin,mountain',
      description: 'Nádherná chalupa ideálna pre rodiny a skupiny priateľov. Nachádza sa v srdci Vysokých Tatier s výhľadom na hory. Úplne vybavená kuchyňa, teplá voda počas celého roka a komfortný pobyt garantovaný.',
      rating: 9.8,
      ratingText: 'Výnimočné',
      beds: 6,
      rooms: 3,
      bathrooms: 2,
      amenities: ['WiFi', 'Sauna', 'Vírivka', 'Domáce zvieratá', 'Ústredné kúrenie', 'TV'],
      photos: [
        'https://source.unsplash.com/1200x600/?cabin,mountain',
        'https://source.unsplash.com/600x400/?bedroom,cozy',
        'https://source.unsplash.com/600x400/?kitchen,modern',
        'https://source.unsplash.com/600x400/?bathtub,luxury'
      ]
    },
    '2': {
      id: '2',
      name: 'Lesopark Apartmány',
      location: 'Liptov, Slovensko',
      city: 'Liptov',
      price: 60,
      img: 'https://source.unsplash.com/1200x600/?apartment,forest',
      description: 'Moderné apartmány s výhľadom na les. Ideálne na relaxáciu a oddych. Každý apartmán má vlastnú terasu a možnosť grilu.',
      rating: 9.2,
      ratingText: 'Skvelé',
      beds: 4,
      rooms: 2,
      bathrooms: 1,
      amenities: ['WiFi', 'Kuchyňa', 'Klimatizácia', 'Parkovaní', 'TV'],
      photos: [
        'https://source.unsplash.com/1200x600/?apartment,forest',
        'https://source.unsplash.com/600x400/?living-room,modern',
        'https://source.unsplash.com/600x400/?balcony,sunset'
      ]
    }
  };

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.id = params.get('id');
      if (this.id) {
        this.accommodation = this.mockAccommodations[this.id] || null;
        if (!this.accommodation) {
          // Create default accommodation for unknown IDs
          this.accommodation = {
            id: this.id,
            name: 'Ubytovanie',
            location: 'Slovensko',
            price: 70,
            img: 'https://source.unsplash.com/1200x600/?accommodation',
            description: 'Krásne ubytovanie s úplným vybavením pre vašu pohodlnú návštevu.',
            rating: 8.5,
            ratingText: 'Veľmi dobré',
            beds: 4,
            rooms: 2,
            bathrooms: 1,
            amenities: ['WiFi', 'Kuchyňa', 'TV'],
            photos: ['https://source.unsplash.com/1200x600/?accommodation']
          };
        }
      }
    });

    this.apiService.getProperty('chalupa-chotar').subscribe(property => {
      console.log('Fetched property:', property);
    });
  }

  getGalleyPhotos(): string[] {
    return this.accommodation?.photos || [this.accommodation?.img || 'https://source.unsplash.com/1200x600/?accommodation'];
  }

  getMainPhoto(): string {
    const photos = this.getGalleyPhotos();
    return photos[0] || this.accommodation?.img || '';
  }

  getThumbPhotos(): string[] {
    const photos = this.getGalleyPhotos();
    return photos.slice(1, 4);
  }

  getRemainingPhotos(): number {
    const photos = this.getGalleyPhotos();
    return Math.max(0, photos.length - 4);
  }
}
