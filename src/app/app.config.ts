import { ApplicationConfig, provideBrowserGlobalErrorListeners, importProvidersFrom, APP_INITIALIZER } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { NbThemeModule, NbIconLibraries } from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';

import { routes } from './app.routes';

function setupBootstrapIcons(iconLibraries: NbIconLibraries) {
    iconLibraries.registerFontPack('bi', {
        packClass: 'bi',
        iconClassPrefix: 'bi'
    });
}

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes),
        provideNoopAnimations(),
        importProvidersFrom(
            NbThemeModule.forRoot(),
            NbEvaIconsModule
        ),
        {
            provide: APP_INITIALIZER,
            useFactory: (iconLibraries: NbIconLibraries) => () => setupBootstrapIcons(iconLibraries),
            deps: [NbIconLibraries],
            multi: true
        }
    ]
};
