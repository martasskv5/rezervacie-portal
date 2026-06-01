import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { NbIconModule } from '@nebular/theme';

import { Api } from '@core/api/api.service';
import { FavoritesService } from '@core/services/favorites.service';
import { GetAminities } from '@shared/models/GetAminities';
import { CreateReservation } from '@shared/models/CreateReservation';
import { GetImages } from '@shared/models/GetImages';
import { GetProperty } from '@shared/models/GetProperty';
import { LanguageService } from '@shared/i18n/language.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { RezervacieCalendarComponent } from '@0z6sw/rezervacie-calendar';

@Component({
    selector: 'app-accommodation-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, NbIconModule, TranslatePipe, RezervacieCalendarComponent],
    templateUrl: './accommodation-detail.html',
    styleUrls: ['./accommodation-detail.scss']
})
export class AccommodationDetailComponent implements OnInit {
    accommodation: WritableSignal<GetProperty | null> = signal(null);
    images: WritableSignal<GetImages[] | null> = signal(null);
    amenities: WritableSignal<GetAminities[] | null> = signal(null);
    lightboxIndex = signal<number | null>(null);
    slug: string | null = "demo";
    reservationError = signal<string | null>(null);
    reservationSuccess = signal<string | null>(null);
    isSubmittingReservation = signal(false);
    adults = signal(1);
    children = signal(0);
    reservationForm: CreateReservation = {
        guestName: '',
        guestEmail: '',
        checkIn: '',
        checkOut: '',
        spacesUsed: 1,
    };

    private api = inject(Api);
    private favoritesService = inject(FavoritesService);
    private languageService = inject(LanguageService);
    favorite = signal(false);

    constructor(private route: ActivatedRoute) { }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            const rawSlug = params.get('slug');
            this.slug = rawSlug && rawSlug !== 'undefined' ? rawSlug : null;

            if (!this.slug) {
                console.warn('Accommodation slug is missing or invalid:', rawSlug);
                return;
            }

            this.api.getProperty(this.slug).subscribe({
                next: (data) => {
                    this.accommodation.set(data);
                    this.favorite.set(this.favoritesService.isFavorite(data.slug || data.id));
                    this.setGuestCounts(this.minGuests, 0);
                },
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
        });
    }

    getGalleyPhotos(): string[] {
        return ['/hero.jpg'];
    }

    getMainPhoto(): string {
        const primaryPhoto = this.images()?.filter(img => img.isPrimary)[0];
        return primaryPhoto ? primaryPhoto.imageUrl : '/hero.jpg';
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

    get minGuests(): number {
        return Math.max(1, this.accommodation()?.minGuests ?? 1);
    }

    get maxGuests(): number {
        return Math.max(this.minGuests, this.accommodation()?.maxGuests ?? this.minGuests);
    }

    get guestOptions(): number[] {
        return Array.from({ length: this.maxGuests - this.minGuests + 1 }, (_, index) => this.minGuests + index);
    }

    get reservationNights(): number {
        if (!this.reservationForm.checkIn || !this.reservationForm.checkOut) {
            return 0;
        }

        const checkIn = new Date(this.reservationForm.checkIn);
        const checkOut = new Date(this.reservationForm.checkOut);
        checkIn.setHours(0, 0, 0, 0);
        checkOut.setHours(0, 0, 0, 0);

        const diffMs = checkOut.getTime() - checkIn.getTime();
        const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return Number.isFinite(nights) && nights > 0 ? nights : 0;
    }

    get totalPrice(): number {
        return (this.accommodation()?.pricePerNight ?? 0) * this.reservationNights;
    }

    onGuestsChange(value: string | number): void {
        this.reservationForm.spacesUsed = Number(value);
        this.ensureValidSpacesUsed();
    }

    incrementAdults(): void {
        this.setGuestCounts(this.adults() + 1, this.children());
    }

    decrementAdults(): void {
        this.setGuestCounts(this.adults() - 1, this.children());
    }

    incrementChildren(): void {
        this.setGuestCounts(this.adults(), this.children() + 1);
    }

    decrementChildren(): void {
        this.setGuestCounts(this.adults(), this.children() - 1);
    }

    private setGuestCounts(adults: number, children: number): void {
        const minAdults = 1;
        adults = Math.max(minAdults, adults);
        children = Math.max(0, children);

        let total = adults + children;
        if (total > this.maxGuests) {
            const overflow = total - this.maxGuests;
            children = Math.max(0, children - overflow);
            total = adults + children;
        }

        if (total < this.minGuests) {
            adults = Math.max(minAdults, this.minGuests);
            children = 0;
            total = adults;
        }

        this.adults.set(adults);
        this.children.set(children);
        this.reservationForm.spacesUsed = total;
    }

    submitReservation(): void {
        this.reservationError.set(null);
        this.reservationSuccess.set(null);

        const validationError = this.validateReservationForm();
        if (validationError) {
            this.reservationError.set(validationError);
            return;
        }

        if (!this.slug) {
            this.reservationError.set(this.languageService.translate('detail.errorMissingProperty'));
            return;
        }

        this.isSubmittingReservation.set(true);

        this.api.createReservation(this.slug, {
            ...this.reservationForm,
            guestName: this.reservationForm.guestName.trim(),
            guestEmail: this.reservationForm.guestEmail.trim(),
            spacesUsed: Number(this.reservationForm.spacesUsed),
        }).subscribe({
            next: () => {
                this.isSubmittingReservation.set(false);
                this.reservationSuccess.set(this.languageService.translate('detail.reservationSuccess'));
                this.reservationForm = {
                    guestName: '',
                    guestEmail: '',
                    checkIn: '',
                    checkOut: '',
                    spacesUsed: this.maxGuests,
                };
            },
            error: (error) => {
                this.isSubmittingReservation.set(false);
                const apiMessage = typeof error?.error === 'string'
                    ? error.error
                    : error?.error?.message;
                this.reservationError.set(apiMessage || this.languageService.translate('detail.errorReservationFailed'));
            }
        });
    }

    toggleFavorite($event?: Event): void {
        if ($event) { $event.stopPropagation(); }
        const acc = this.accommodation();
        if (!acc) return;

        const item = {
            id: acc.slug || acc.id,
            title: acc.title,
            imageUrl: this.getMainPhoto()
        };

        this.favoritesService.toggle(item);
        this.favorite.set(this.favoritesService.isFavorite(item.id));
    }

    private ensureValidSpacesUsed(): void {
        const spacesUsed = Number(this.reservationForm.spacesUsed || this.minGuests);
        this.reservationForm.spacesUsed = Math.min(this.maxGuests, Math.max(this.minGuests, spacesUsed));
    }

    private validateReservationForm(): string | null {
        const { guestName, guestEmail, checkIn, checkOut } = this.reservationForm;
        const spacesUsed = Number(this.reservationForm.spacesUsed);

        if (!guestName.trim()) {
            return this.languageService.translate('detail.errorName');
        }

        if (!guestEmail.trim()) {
            return this.languageService.translate('detail.errorEmail');
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(guestEmail.trim())) {
            return this.languageService.translate('detail.errorEmailInvalid');
        }

        if (!checkIn) {
            return this.languageService.translate('detail.errorCheckIn');
        }

        if (!checkOut) {
            return this.languageService.translate('detail.errorCheckOut');
        }

        if (this.reservationNights <= 0) {
            return this.languageService.translate('detail.errorDateOrder');
        }

        if (!Number.isFinite(spacesUsed) || spacesUsed < this.minGuests || spacesUsed > this.maxGuests) {
            return this.languageService.translate('detail.errorGuestCount', { min: this.minGuests, max: this.maxGuests });
        }

        return null;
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
