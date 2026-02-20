import { Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout';
import { HomeComponent } from './pages/home/home';
import { RegistrationLandingComponent } from './pages/registration-landing/registration-landing';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: HomeComponent
      }
      ,
      {
        path: 'registracia',
        component: RegistrationLandingComponent
      }
    ]
  }
];