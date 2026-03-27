import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { NbIconModule } from '@nebular/theme';

import { Api } from '@core/api/api.service';
import { GetAminities } from '@shared/models/GetAminities';
import { GetImages } from '@shared/models/GetImages';
import { GetProperty } from '@shared/models/GetProperty';
import { Accommodation } from '@shared/models/accommodation-type';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { RezervacieCalendarComponent } from '@0z6sw/rezervacie-calendar';

@Component({
    selector: 'app-accommodation-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, NbIconModule, TranslatePipe, RezervacieCalendarComponent],
    templateUrl: './accommodation-detail.html',
    styleUrls: ['./accommodation-detail.scss']
})
export class AccommodationDetailComponent implements OnInit {
    accommodation: WritableSignal<GetProperty | null> = signal(null);
    images: WritableSignal<GetImages[] | null> = signal(null);
    amenities: WritableSignal<GetAminities[] | null> = signal(null);
    lightboxIndex = signal<number | null>(null);
    slug: string | null = "demo";

    private api = inject(Api);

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
            amenities: ['WiFi', 'Kuchyňa', 'Klimatizácia', 'Parkovanie', 'TV'],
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
                    next: (data) => this.accommodation.set(data),
                    error: (err) => console.error('Error fetching property:', err)
                });
                this.api.getImages(this.slug).subscribe({
                    next: (data) => this.images.set(data),
                    error: (err) => console.error('Error fetching images:', err)
                });
                this.api.getAminities(this.slug).subscribe({
                    next: (data) => this.amenities.set(data),
                    error: (err) => console.error('Error fetching amenities:', err)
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

    getGalleryPhotos(): string[] {
        return [this.getMainPhoto(), ...this.getSecondaryPhotos().map(photo => photo.imageUrl)];
    }

    getSecondaryPhotos(): GetImages[] {
        return (this.images() ?? []).filter(img => !img.isPrimary);
    }

    getThumbPhotos(): string[] {
        const secondaryPhotos = this.getSecondaryPhotos().map(photo => photo.imageUrl);
        return secondaryPhotos.slice(0, this.getRemainingPhotos() > 0 ? 3 : 4);
    }

    getMorePhotosPreview(): string | null {
        const secondaryPhotos = this.getSecondaryPhotos().map(photo => photo.imageUrl);
        return secondaryPhotos[3] ?? secondaryPhotos[secondaryPhotos.length - 1] ?? null;
    }

    getRemainingPhotos(): number {
        return Math.max(0, this.getSecondaryPhotos().length - 4);
    }

    openLightbox(index: number): void {
        const galleryPhotos = this.getGalleryPhotos();
        if (!galleryPhotos.length) {
            return;
        }

        const safeIndex = Math.min(Math.max(index, 0), galleryPhotos.length - 1);
        this.lightboxIndex.set(safeIndex);
    }

    closeLightbox(): void {
        this.lightboxIndex.set(null);
    }

    showPreviousPhoto(): void {
        const currentIndex = this.lightboxIndex();
        const galleryPhotos = this.getGalleryPhotos();
        if (currentIndex === null || !galleryPhotos.length) {
            return;
        }

        this.lightboxIndex.set((currentIndex - 1 + galleryPhotos.length) % galleryPhotos.length);
    }

    showNextPhoto(): void {
        const currentIndex = this.lightboxIndex();
        const galleryPhotos = this.getGalleryPhotos();
        if (currentIndex === null || !galleryPhotos.length) {
            return;
        }

        this.lightboxIndex.set((currentIndex + 1) % galleryPhotos.length);
    }

    getActiveLightboxPhoto(): string | null {
        const currentIndex = this.lightboxIndex();
        if (currentIndex === null) {
            return null;
        }

        return this.getGalleryPhotos()[currentIndex] ?? null;
    }

    @HostListener('document:keydown', ['$event'])
    handleKeyboardNavigation(event: KeyboardEvent): void {
        if (this.lightboxIndex() === null) {
            return;
        }

        if (event.key === 'Escape') {
            this.closeLightbox();
        }

        if (event.key === 'ArrowLeft') {
            this.showPreviousPhoto();
        }

        if (event.key === 'ArrowRight') {
            this.showNextPhoto();
        }
    }
}
