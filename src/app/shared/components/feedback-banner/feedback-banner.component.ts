import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export type FeedbackBannerVariant =
  | 'error'
  | 'warning'
  | 'info'
  | 'empty'
  | 'success';

const VARIANT_ICONS: Readonly<Record<FeedbackBannerVariant, string>> = {
  error: 'error_outline',
  warning: 'warning_amber',
  info: 'info',
  empty: 'inbox',
  success: 'check_circle',
};

@Component({
  selector: 'app-feedback-banner',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './feedback-banner.component.html',
  styleUrl: './feedback-banner.component.css',
})
export class FeedbackBannerComponent {
  @Input() variant: FeedbackBannerVariant = 'info';
  @Input({ required: true }) message = '';
  @Input() detail?: string;
  @Input() retryLabel?: string;
  @Input() dismissible = true;

  @Output() readonly retry = new EventEmitter<void>();
  @Output() readonly dismiss = new EventEmitter<void>();

  get iconName(): string {
    return VARIANT_ICONS[this.variant];
  }

  get ariaRole(): 'alert' | 'status' {
    return this.variant === 'error' || this.variant === 'warning'
      ? 'alert'
      : 'status';
  }

  get ariaLive(): 'assertive' | 'polite' {
    return this.variant === 'error' || this.variant === 'warning'
      ? 'assertive'
      : 'polite';
  }

  onRetry(): void {
    this.retry.emit();
  }

  onDismiss(): void {
    this.dismiss.emit();
  }
}
