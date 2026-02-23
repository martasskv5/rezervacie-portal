import { Component, inject } from '@angular/core';

import { NbIconModule, NbLayoutModule, NbThemeService, NbJSThemeVariable } from '@nebular/theme';

@Component({
    standalone: true,
    templateUrl: './registration-landing.html',
    styleUrls: ['./registration-landing.scss'],
    imports: [NbIconModule, NbLayoutModule]
})
export class RegistrationLandingComponent { 
    private themeService = inject(NbThemeService);
    success: NbJSThemeVariable | string | string[] = '';

    ngOnInit() {
        this.themeService.getJsTheme().subscribe(theme => {
            if (theme.variables){
                this.success = theme.variables['success'] || '';
            }
        });
    }

}
