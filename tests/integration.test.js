import { beforeAll, afterAll, afterEach, test, expect } from '@jest/globals';
import { setupServer } from 'msw/node';
import { http, HttpResponse, delay } from 'msw';
import { print } from 'graphql';
import { handlers } from '../src/mocks/handlers.js';
import { GET_BOOK, GET_USER } from '../src/api/queries.js';
import { createClient } from '../src/api/apollo.js';
import { createApiClient } from '../src/api/restClient.js';
import { createLibraryStore, fetchGenres, fetchBooks, fetchUsers, genreSelected } from '../src/store/library.js';
import { books } from '../src/mocks/data.js';
import { bookSummary } from '../src/mocks/model.js';
const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
const base = 'http://localhost:5173/';
async function query(document, variables) {
  return fetch(`${base}graphql`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: typeof document === 'string' ? document : print(document), variables }) }).then(response => response.json());
}
test('REST lista un máximo de diez libros del género y rechaza un género inexistente', async () => {
  const response = await fetch(`${base}api/books?genre=ficcion`).then(result => result.json());
  expect(response.items).toHaveLength(10);
  expect(response.total).toBe(11);
  expect(response.items.every(book => book.genreId === 'ficcion')).toBe(true);
  expect((await fetch(`${base}api/books?genre=no-existe`)).status).toBe(404);
});
test('las copias disponibles y prestadas siempre suman el total sin valores negativos', () => {
  for (const book of books.map(bookSummary)) {
    expect(book.availableCopies + book.borrowedCopies).toBe(book.totalCopies);
    expect(book.availableCopies).toBeGreaterThanOrEqual(0);
  }
});
test('GraphQL relaciona usuarios y libros con fechas y filtra los préstamos devueltos', async () => {
  const book = await query(GET_BOOK, { id: 'b1' });
  expect(book.errors).toBeUndefined();
  expect(book.data.book.currentLoans).toHaveLength(2);
  expect(book.data.book.currentLoans[0].user.name).toBe('Ana Torres');
  expect(book.data.book.currentLoans[0].loanDate).toBe('2026-12-01');
  const returned = await query(GET_BOOK, { id: 'b3' });
  expect(returned.data.book.currentLoans).toEqual([]);
  const user = await query(GET_USER, { id: 'u1' });
  expect(user.data.user.loans).toHaveLength(3);
  expect(user.data.user.loans.filter(loan => !loan.returnedOn)).toHaveLength(2);
  expect(user.data.user.loans.find(loan => loan.returnedOn).book.isbn).toHaveLength(13);
});
test('el esquema limita los campos de respuesta y no permite mutaciones', async () => {
  const small = await query('query Small { book(id: "b1") { title } }');
  expect(small.data.book).toEqual({ title: 'Cien años de soledad' });
  const mutation = await query('mutation { createBook(title: "Nuevo") { id } }');
  expect(mutation.errors.length).toBeGreaterThan(0);
  for (const document of [GET_BOOK, GET_USER]) {
    const missing = await query(document, { id: 'no-existe' });
    expect(missing.errors[0].extensions.code).toBe('NOT_FOUND');
  }
});
test('Redux evita consultas duplicadas, conserva géneros y recupera errores', async () => {
  const store = createLibraryStore(base);
  await Promise.all([store.dispatch(fetchGenres()), store.dispatch(fetchGenres())]);
  expect(store.getState().library.genres.status).toBe('succeeded');
  expect((await store.dispatch(fetchGenres())).meta.condition).toBe(true);
  store.dispatch(genreSelected('poesia'));
  expect(store.getState().library.selectedGenre).toBe('poesia');
  await store.dispatch(fetchBooks('poesia'));
  expect((await store.dispatch(fetchBooks('poesia'))).meta.condition).toBe(true);
  await store.dispatch(fetchUsers());
  expect((await store.dispatch(fetchUsers())).meta.condition).toBe(true);
  expect(store.getState().library.users.items).toHaveLength(4);
});
test('Apollo reutiliza datos y permite recuperarse de un error HTTP', async () => {
  const client = createClient(`${base}graphql`);
  const options = { query: GET_BOOK, variables: { id: 'b1' } };
  try {
    await client.query(options);
    server.use(http.post('*/graphql', () => HttpResponse.json({}, { status: 500 })));
    expect((await client.query(options)).data.book.id).toBe('b1');
    await expect(client.query({ ...options, fetchPolicy: 'network-only' })).rejects.toThrow();
    server.resetHandlers();
    expect((await client.query({ ...options, fetchPolicy: 'network-only' })).data.book.id).toBe('b1');
  } finally { client.stop(); }
});
test('el cliente REST comparte peticiones y puede actualizar la caché', async () => {
  const get = createApiClient(base);
  let count = 0;
  server.use(http.get('*/api/genres', async () => { count++; await delay(20); return HttpResponse.json([]); }));
  await Promise.all([get('api/genres'), get('api/genres')]);
  await get('api/genres');
  expect(count).toBe(1);
  await get('api/genres', { refresh: true });
  expect(count).toBe(2);
});
test('el cliente REST identifica errores HTTP y de conexión', async () => {
  const get = createApiClient(base);
  for (const status of [404, 400, 500]) {
    server.use(http.get('*/api/genres', () => HttpResponse.json({}, { status })));
    await expect(get('api/genres')).rejects.toMatchObject({ status });
  }
  server.use(http.get('*/api/genres', () => HttpResponse.error()));
  await expect(get('api/genres')).rejects.toMatchObject({ status: 0 });
});
