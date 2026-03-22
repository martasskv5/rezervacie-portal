import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { TranslatePipe } from '@shared/i18n/translate.pipe';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule, TranslatePipe],
  templateUrl: './footer.html',
  styleUrls: ['./footer.scss']
})
export class FooterComponent {}
