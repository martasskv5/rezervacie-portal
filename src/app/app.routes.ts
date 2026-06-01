import { Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout';
import { HomeComponent } from './pages/home/home';
import { RegistrationLandingComponent } from './pages/registration-landing/registration-landing';
import { AccommodationDetailComponent } from './pages/accommodation-detail/accommodation-detail';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: HomeComponent
      },
      {
        path: 'ubytovanie/:slug',
        component: AccommodationDetailComponent
      },
      {
        path: 'registracia',
        component: RegistrationLandingComponent
      },
      {
        path: 'privacy-policy',
        loadComponent: () => import('./pages/privacy-policy/privacy-policy').then(m => m.PrivacyPolicy)
      },
      {
        path: 'search',
        loadComponent: () => import('./pages/search/search').then(m => m.SearchComponent)
      },
      {
        path: 'locations',
        loadComponent: () => import('./pages/locations/locations').then(m => m.LocationsComponent)
      }
    ]
  }
];