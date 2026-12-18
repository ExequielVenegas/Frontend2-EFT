import { describe, test, expect } from '@jest/globals';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderApp } from './support/renderApp';
import { server } from './support/server.js';
describe('Catálogo por género y Redux', () => {
  test('obtiene géneros y limita a diez libros con información bibliográfica y disponibilidad', async () => {
    renderApp();
    expect(screen.getByText('Cargando géneros…')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true });
    expect(screen.getAllByRole('article')).toHaveLength(10);
    expect(screen.getByRole('status')).toHaveTextContent('10 de 11 libros');
    expect(screen.queryByRole('heading', { name: 'El extranjero' })).not.toBeInTheDocument();
    const card = screen.getByRole('heading', { name: 'Cien años de soledad', exact: true }).closest('article');
    expect(card).toHaveTextContent('Gabriel García Márquez');
    expect(card).toHaveTextContent(/ISBN \d{13}/);
    expect(card).toHaveTextContent('0 disponibles');
    expect(card).toHaveTextContent('2 prestadas');
    expect(document.title).toBe('Catálogo | Lecturas para Todos');
  });
  test('cambia de género y conserva la selección al navegar', async () => {
    const user = userEvent.setup();
    const { store } = renderApp();
    await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true });
    await user.selectOptions(screen.getByLabelText('Género literario'), 'poesia');
    expect(await screen.findByRole('heading', { name: 'Desolación' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(store.getState().library.selectedGenre).toBe('poesia');
    await user.click(screen.getByRole('link', { name: 'Usuarios y préstamos', exact: true }));
    await screen.findByRole('heading', { name: 'Ana Torres' });
    await user.click(screen.getByRole('link', { name: 'Catálogo', exact: true }));
    expect(screen.getByLabelText('Género literario')).toHaveValue('poesia');
    expect(screen.getByRole('heading', { name: 'Desolación' })).toBeInTheDocument();
  });
  test('informa géneros vacíos', async () => {
    server.use(http.get('*/api/genres', () => HttpResponse.json([])));
    renderApp();
    expect(await screen.findByRole('heading', { name: 'No hay géneros disponibles' })).toBeInTheDocument();
  });
  test('informa un género sin libros', async () => {
    server.use(http.get('*/api/books', () => HttpResponse.json({ items: [], total: 0 })));
    renderApp();
    expect(await screen.findByRole('heading', { name: 'No hay libros en este género' })).toBeInTheDocument();
  });
  test('recupera la carga de géneros después de un fallo REST', async () => {
    server.use(http.get('*/api/genres', () => HttpResponse.json({}, { status: 500 }), { once: true }));
    const user = userEvent.setup();
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar el catálogo');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true })).toBeInTheDocument();
  });
  test('recupera la carga de libros después de un fallo de red', async () => {
    server.use(http.get('*/api/books', () => HttpResponse.error(), { once: true }));
    const user = userEvent.setup();
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Comprueba tu conexión');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true })).toBeInTheDocument();
  });
});
describe('Libro y préstamos vigentes', () => {
  test('muestra copias y usuarios con fechas desde GraphQL', async () => {
    renderApp('/libros/b1');
    expect(screen.getByText('Cargando libro y préstamos…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true })).toBeInTheDocument();
    expect(screen.getByText(/ISBN \d{13}/)).toBeInTheDocument();
    expect(screen.getByText('Copias disponibles').closest('div')).toHaveTextContent('0');
    expect(screen.getByText('Copias prestadas').closest('div')).toHaveTextContent('2');
    const loans = screen.getByRole('region', { name: 'Préstamos vigentes' });
    expect(within(loans).getByRole('link', { name: 'Ana Torres' })).toHaveAttribute('href', '#/usuarios/u1');
    expect(loans).toHaveTextContent('01-12-2026');
    expect(loans).toHaveTextContent('15-12-2026');
    expect(within(loans).getByRole('link', { name: 'Luis Rojas' })).toBeInTheDocument();
  });
  test('abre un libro desde el catálogo y vuelve al mismo género', async () => {
    const user = userEvent.setup();
    renderApp();
    const heading = await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true });
    await user.click(within(heading.closest('article')).getByRole('link', { name: 'Ver libro y préstamos' }));
    await screen.findByRole('link', { name: 'Ana Torres' });
    await user.click(screen.getByRole('link', { name: 'Todos los libros' }));
    expect(screen.getAllByRole('article')).toHaveLength(10);
  });
  test('no incluye préstamos devueltos entre los vigentes', async () => {
    renderApp('/libros/b3');
    expect(await screen.findByRole('heading', { name: 'Este libro no tiene préstamos vigentes' })).toBeInTheDocument();
    expect(screen.getByText('Copias disponibles').closest('div')).toHaveTextContent('3');
    expect(screen.queryByRole('link', { name: 'Ana Torres' })).not.toBeInTheDocument();
  });
  test('maneja libro inexistente', async () => {
    renderApp('/libros/no-existe');
    expect(await screen.findByRole('heading', { name: 'Libro no encontrado' })).toBeInTheDocument();
  });
  test('recupera un fallo GraphQL con reintento', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'Fallo temporal' }] }), { once: true }));
    const user = userEvent.setup();
    renderApp('/libros/b1');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar el libro');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('link', { name: 'Ana Torres' })).toBeInTheDocument();
  });
});
describe('Usuarios e historial de préstamos', () => {
  test('lista usuarios y permite consultar el historial completo', async () => {
    const user = userEvent.setup();
    renderApp('/usuarios');
    expect(screen.getByText('Cargando usuarios…')).toBeInTheDocument();
    const title = await screen.findByRole('heading', { name: 'Ana Torres' });
    expect(title.closest('article')).toHaveTextContent('2 préstamos vigentes · 3 préstamos registrados');
    await user.click(within(title.closest('article')).getByRole('link'));
    expect(await screen.findByRole('heading', { name: 'Ana Torres', level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Cien años de soledad' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Orgullo y prejuicio' }).closest('article')).toHaveTextContent('Devuelto');
    expect(screen.getByText('22-11-2026')).toBeInTheDocument();
    expect(screen.getByText('Devuelto el')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Cien años de soledad' }));
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', level: 1 })).toBeInTheDocument();
  });
  test('navega del préstamo de un libro al usuario y regresa al listado', async () => {
    const user = userEvent.setup();
    renderApp('/libros/b1');
    await user.click(await screen.findByRole('link', { name: 'Ana Torres' }));
    await screen.findByRole('heading', { name: 'Ana Torres', level: 1 });
    await user.click(screen.getByRole('link', { name: 'Todos los usuarios' }));
    expect(await screen.findByRole('heading', { name: 'Diego Vera' })).toBeInTheDocument();
  });
  test('muestra usuarios sin historial', async () => {
    renderApp('/usuarios/u4');
    expect(await screen.findByRole('heading', { name: 'Este usuario no tiene préstamos registrados' })).toBeInTheDocument();
  });
  test('muestra un listado de usuarios vacío', async () => {
    server.use(http.get('*/api/users', () => HttpResponse.json([])));
    renderApp('/usuarios');
    expect(await screen.findByRole('heading', { name: 'No hay usuarios registrados' })).toBeInTheDocument();
  });
  test('recupera la consulta REST de usuarios', async () => {
    server.use(http.get('*/api/users', () => HttpResponse.json({}, { status: 500 }), { once: true }));
    const user = userEvent.setup();
    renderApp('/usuarios');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Ana Torres' })).toBeInTheDocument();
  });
  test('recupera la consulta GraphQL de préstamos', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({}, { status: 503 }), { once: true }));
    const user = userEvent.setup();
    renderApp('/usuarios/u1');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar los préstamos del usuario');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Ana Torres', level: 1 })).toBeInTheDocument();
  });
  test('maneja usuario inexistente', async () => {
    renderApp('/usuarios/no-existe');
    expect(await screen.findByRole('heading', { name: 'Usuario no encontrado' })).toBeInTheDocument();
  });
});
describe('Rutas y accesibilidad', () => {
  test('una ruta desconocida permite volver al catálogo', async () => {
    const user = userEvent.setup();
    renderApp('/otra-ruta');
    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument();
    expect(document.title).toBe('Página no encontrada | Lecturas para Todos');
    await user.click(screen.getByRole('link', { name: 'Volver al catálogo' }));
    expect(await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true })).toBeInTheDocument();
  });
  test('el enlace de salto enfoca el contenido', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('link', { name: 'Saltar al contenido' }));
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    await screen.findByRole('heading', { name: 'Cien años de soledad', exact: true });
  });
});
