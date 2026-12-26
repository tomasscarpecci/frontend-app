import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export type FeedbackVariant = 'success' | 'error' | 'warning' | 'info';

export interface FeedbackOptions {
  duration?: number;
  actionLabel?: string;
}

const DEFAULT_DURATIONS: Readonly<Record<FeedbackVariant, number>> = {
  success: 3500,
  info: 3500,
  warning: 4500,
  error: 6000,
};

const PANEL_CLASSES: Readonly<Record<FeedbackVariant, string>> = {
  success: 'feedback-snackbar-success',
  info: 'feedback-snackbar-info',
  warning: 'feedback-snackbar-warning',
  error: 'feedback-snackbar-error',
};

const DEFAULT_ACTION_LABEL = 'Cerrar';
const DEFAULT_FALLBACK_ERROR = 'Ocurrió un error inesperado. Intentá nuevamente.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeText(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('<')) {
    return null;
  }
  return trimmed;
}

function extractMessageFromErrorsArray(errors: unknown[]): string | null {
  const messages: string[] = [];

  for (const item of errors) {
    if (typeof item === 'string') {
      const cleaned = sanitizeText(item);
      if (cleaned) {
        messages.push(cleaned);
      }
      continue;
    }

    if (isRecord(item)) {
      const candidate =
        typeof item['message'] === 'string'
          ? item['message']
          : typeof item['msg'] === 'string'
            ? item['msg']
            : null;
      if (candidate) {
        const cleaned = sanitizeText(candidate);
        if (cleaned) {
          messages.push(cleaned);
        }
      }
    }
  }

  return messages.length > 0 ? messages.join('. ') : null;
}

function extractBackendMessage(body: unknown): string | null {
  if (typeof body === 'string') {
    return sanitizeText(body);
  }

  if (!isRecord(body)) {
    return null;
  }

  const message = body['message'];
  if (typeof message === 'string') {
    const cleaned = sanitizeText(message);
    if (cleaned) {
      return cleaned;
    }
  } else if (Array.isArray(message)) {
    const combined = extractMessageFromErrorsArray(message);
    if (combined) {
      return combined;
    }
  }

  const errors = body['errors'];
  if (Array.isArray(errors)) {
    const combined = extractMessageFromErrorsArray(errors);
    if (combined) {
      return combined;
    }
  }

  const errorField = body['error'];
  if (typeof errorField === 'string') {
    return sanitizeText(errorField);
  }

  return null;
}

@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  private readonly snackBar = inject(MatSnackBar);

  showSuccess(message: string, options?: FeedbackOptions): void {
    this.open('success', message, options);
  }

  showError(message: string, options?: FeedbackOptions): void {
    this.open('error', message, options);
  }

  showWarning(message: string, options?: FeedbackOptions): void {
    this.open('warning', message, options);
  }

  showInfo(message: string, options?: FeedbackOptions): void {
    this.open('info', message, options);
  }

  showHttpError(
    error: unknown,
    fallbackMessage = DEFAULT_FALLBACK_ERROR,
    options?: FeedbackOptions
  ): string {
    const friendlyMessage = this.mapHttpErrorMessage(error, fallbackMessage);
    this.showError(friendlyMessage, options);
    return friendlyMessage;
  }

  mapHttpErrorMessage(
    error: unknown,
    fallbackMessage = DEFAULT_FALLBACK_ERROR
  ): string {
    if (error instanceof HttpErrorResponse) {
      const backendMessage = extractBackendMessage(error.error);

      if (error.status === 0) {
        return (
          backendMessage ??
          'No se pudo conectar con el servidor. Verificá tu conexión e intentá nuevamente.'
        );
      }

      if (error.status === 400) {
        return (
          backendMessage ??
          'Los datos enviados no son válidos. Revisá la información e intentá nuevamente.'
        );
      }

      if (error.status === 404) {
        return backendMessage ?? 'No se encontró el recurso solicitado.';
      }

      if (error.status === 409) {
        return (
          backendMessage ??
          'La operación entra en conflicto con datos existentes.'
        );
      }

      if (error.status >= 500) {
        return (
          backendMessage ??
          'Ocurrió un error en el servidor. Intentá nuevamente más tarde.'
        );
      }

      return backendMessage ?? fallbackMessage;
    }

    if (error instanceof Error) {
      const cleaned = sanitizeText(error.message);
      if (cleaned) {
        return cleaned;
      }
    }

    return fallbackMessage;
  }

  dismiss(): void {
    this.snackBar.dismiss();
  }

  private open(
    variant: FeedbackVariant,
    message: string,
    options?: FeedbackOptions
  ): void {
    const config: MatSnackBarConfig = {
      duration: options?.duration ?? DEFAULT_DURATIONS[variant],
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: [PANEL_CLASSES[variant]],
      politeness:
        variant === 'error' || variant === 'warning' ? 'assertive' : 'polite',
    };

    this.snackBar.open(message, options?.actionLabel ?? DEFAULT_ACTION_LABEL, config);
  }
}
