import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TranslatePipe } from '@shared/i18n/translate.pipe';

@Component({
  selector: 'rezervacie-portal-privacy-policy',
  imports: [TranslatePipe],
  templateUrl: './privacy-policy.html',
  styleUrls: ['./privacy-policy.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrivacyPolicy {}
