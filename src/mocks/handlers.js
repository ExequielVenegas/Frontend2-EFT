import { http, HttpResponse, delay, graphql as mockGraphql } from 'msw';
import { graphql } from 'graphql';
import { books, users, genres } from './data.js';
import { bookSummary, userSummary } from './model.js';
import { schema, rootValue } from './schema.js';
export const handlers = [
  http.get('*/api/genres', async () => { await delay(250); return HttpResponse.json(genres); }),
  http.get('*/api/books', async ({ request }) => {
    await delay(350);
    const genreId = new URL(request.url).searchParams.get('genre');
    if (!genres.some(genre => genre.id === genreId)) return HttpResponse.json({ message: 'El género no existe.' }, { status: 404 });
    const selected = books.filter(book => book.genreId === genreId);
    return HttpResponse.json({ items: selected.slice(0, 10).map(bookSummary), total: selected.length });
  }),
  http.get('*/api/users', async () => { await delay(300); return HttpResponse.json(users.map(userSummary)); }),
  mockGraphql.link('*/graphql').operation(async ({ query, variables, operationName }) => {
    await delay(450);
    return HttpResponse.json(await graphql({ schema, source: query, rootValue, variableValues: variables, operationName }));
  }),
];
