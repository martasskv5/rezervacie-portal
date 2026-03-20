import { Component, OnInit, inject, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Accommodation } from '@shared/models/accommodation-type';
import { NbIconModule } from '@nebular/theme';

import { Api } from '@core/api/api.service';
import { GetProperty } from '@shared/models/GetProperty';
import { GetImages } from '@shared/models/GetImages';
import { GetAminities } from '@shared/models/GetAminities';

@Component({
    selector: 'app-accommodation-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, NbIconModule],
    templateUrl: './accommodation-detail.html',
    styleUrls: ['./accommodation-detail.scss']
})
export class AccommodationDetailComponent implements OnInit {
    //   accommodation: Accommodation | null = null;
    accommodation: WritableSignal<GetProperty | null> = signal(null);
    images: WritableSignal<GetImages[] | null> = signal(null);
    amenities: WritableSignal<GetAminities[] | null> = signal(null);
    slug: string | null = null;

    private api = inject(Api);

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

    constructor(private route: ActivatedRoute) { }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            this.slug = params.get('slug');
            if (this.slug) {
                this.api.getProperty(this.slug).subscribe({
                    next: (data) => {
                        console.log('Fetched property data:', data);
                        this.accommodation.set(data);
                    },
                    error: (err) => {
                        console.error('Error fetching property:', err);
                    }
                });
                this.api.getImages(this.slug).subscribe({
                    next: (data) => {
                        console.log('Fetched images data:', data);
                        this.images.set(data);
                    },
                    error: (err) => {
                        console.error('Error fetching images:', err);
                    }
                });
                this.api.getAminities(this.slug).subscribe({
                    next: (data) => {
                        console.log('Fetched amenities data:', data);
                        this.amenities.set(data);
                    },
                    error: (err) => {
                        console.error('Error fetching amenities:', err);
                    }
                });
            }
        });
    }

    getGalleyPhotos(): string[] {
        return ['https://source.unsplash.com/1200x600/?accommodation'];
    }

    getMainPhoto(): string {
        const primaryPhoto = this.images()?.filter(img => img.isPrimary)[0];
        return primaryPhoto ? primaryPhoto.imageUrl : 'https://source.unsplash.com/1200x600/?accommodation';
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
