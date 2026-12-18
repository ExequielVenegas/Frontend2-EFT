import React from 'react';
import { Provider } from 'react-redux';
import { ApolloProvider } from '@apollo/client/react';
import { createClient } from './api/apollo.js';
import { createLibraryStore } from './store/library.js';
import App from './App';
export async function start(root) {
  try {
    const { worker } = await import('./mocks/browser.js');
    const base = new URL(import.meta.env.BASE_URL, window.location.href);
    await worker.start({ serviceWorker: { url: new URL('mockServiceWorker.js', base).href }, onUnhandledRequest: 'bypass', quiet: true });
    if (import.meta.env.DEV && window.Cypress) {
      const { http, HttpResponse, delay } = await import('msw');
      window.msw = { worker, http, HttpResponse, delay };
    }
    const client = createClient(new URL('graphql', base).href);
    const store = createLibraryStore(base);
    root.render(<React.StrictMode><Provider store={store}><ApolloProvider client={client}><App /></ApolloProvider></Provider></React.StrictMode>);
  } catch {
    root.render(<main className="startup-error"><h1>No pudimos abrir la biblioteca</h1><p>Recarga la página para volver a intentarlo.</p><button className="button" onClick={() => window.location.reload()}>Reintentar</button></main>);
  }
}
