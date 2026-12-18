export function formatDate(value) {
  return new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
}
export function isNotFound(error) { return Boolean(error?.errors?.some(item => item.extensions?.code === 'NOT_FOUND')); }
