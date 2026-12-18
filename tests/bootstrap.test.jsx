import { beforeEach, afterEach, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
const startWorker = jest.fn();
const worker = { start: startWorker };
jest.unstable_mockModule('msw/browser', () => ({ setupWorker: () => worker }));
const { start } = await import('../src/bootstrap');
beforeEach(() => startWorker.mockReset().mockResolvedValue(undefined));
afterEach(() => { delete window.Cypress; delete window.msw; });
test('espera la activación del mock antes de mostrar la aplicación', async () => {
  let ready;
  startWorker.mockImplementation(() => new Promise(resolve => { ready = resolve; }));
  const root = { render: jest.fn() };
  const starting = start(root);
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(root.render).not.toHaveBeenCalled();
  ready();
  await starting;
  expect(startWorker).toHaveBeenCalledWith(expect.objectContaining({ serviceWorker: { url: 'http://localhost:5173/mockServiceWorker.js' } }));
  expect(root.render).toHaveBeenCalledTimes(1);
  expect(window.msw).toBeUndefined();
});
test('muestra una alternativa si falla el servicio mock', async () => {
  startWorker.mockRejectedValue(new Error('No disponible'));
  const root = { render: jest.fn() };
  await start(root);
  render(root.render.mock.calls[0][0]);
  expect(screen.getByRole('heading', { name: 'No pudimos abrir la biblioteca' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
});
test('habilita los controles de MSW solo para Cypress en desarrollo', async () => {
  window.Cypress = {};
  const root = { render: jest.fn() };
  await start(root);
  expect(window.msw.worker).toBe(worker);
  expect(window.msw.http.post).toEqual(expect.any(Function));
  expect(root.render).toHaveBeenCalledTimes(1);
});
