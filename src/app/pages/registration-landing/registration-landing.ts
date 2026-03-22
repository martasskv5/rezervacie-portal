import { Component, inject } from '@angular/core';
import { NbIconModule, NbJSThemeVariable, NbLayoutModule, NbThemeService } from '@nebular/theme';

import { TranslatePipe } from '@shared/i18n/translate.pipe';

@Component({
    standalone: true,
    templateUrl: './registration-landing.html',
    styleUrls: ['./registration-landing.scss'],
    imports: [NbIconModule, NbLayoutModule, TranslatePipe]
})
export class RegistrationLandingComponent {
    private themeService = inject(NbThemeService);
    success: NbJSThemeVariable | string | string[] = '';

    ngOnInit() {
        this.themeService.getJsTheme().subscribe(theme => {
            if (theme.variables) {
                this.success = theme.variables['success'] || '';
            }
        });
    }
}
