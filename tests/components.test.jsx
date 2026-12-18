import { test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RequestState from '../src/components/RequestState';
import BookCard from '../src/components/BookCard';
import { books } from '../src/mocks/data.js';
import { bookSummary } from '../src/mocks/model.js';
import { formatDate, isNotFound } from '../src/format.js';
test('muestra la carga sin acciones de error', () => {
  render(<RequestState loading label="Cargando libros" />);
  expect(screen.getByRole('status')).toHaveTextContent('Cargando libros');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
test('permite reintentar y volver al catálogo ante un error', async () => {
  const retry = jest.fn();
  const user = userEvent.setup();
  render(<MemoryRouter><RequestState error="Servicio no disponible" retry={retry} /></MemoryRouter>);
  expect(screen.getByRole('alert')).toHaveTextContent('Servicio no disponible');
  await user.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(retry).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('link')).toHaveAttribute('href', '/');
});
test('no muestra mensajes cuando la petición termina bien', () => {
  const { container } = render(<RequestState />);
  expect(container).toBeEmptyDOMElement();
});
test('la tarjeta presenta el ISBN, copias y enlace de consulta', () => {
  render(<MemoryRouter><BookCard book={bookSummary(books[1])} /></MemoryRouter>);
  expect(screen.getByRole('article')).toHaveTextContent(books[1].isbn);
  expect(screen.getByRole('article')).toHaveTextContent('3 disponibles');
  expect(screen.getByRole('link', { name: 'Ver libro y préstamos' })).toHaveAttribute('href', '/libros/b2');
});
test('las fechas y errores de recurso inexistente se interpretan correctamente', () => {
  expect(formatDate('2026-12-01')).toBe('01-12-2026');
  expect(isNotFound(undefined)).toBe(false);
  expect(isNotFound({ errors: [{ message: 'Fallo' }] })).toBe(false);
  expect(isNotFound({ errors: [{ extensions: { code: 'NOT_FOUND' } }] })).toBe(true);
});
