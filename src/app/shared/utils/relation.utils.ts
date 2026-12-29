export function extractEntityId(
  value: { id: string } | string | null | undefined
): string {
  if (!value) {
    return '';
  }
  return typeof value === 'string' ? value : value.id;
}

export function extractEntityIds(
  values: ReadonlyArray<{ id: string } | string> | undefined
): string[] {
  if (!values) {
    return [];
  }
  return values.map((item) => extractEntityId(item)).filter((id) => id.length > 0);
}

export function toDateInputValue(value: string | Date | undefined): string {
  if (!value) {
    return '';
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

export function todayDateInputValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}