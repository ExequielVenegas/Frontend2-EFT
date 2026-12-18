import { render } from '@testing-library/react';
import { ApolloProvider } from '@apollo/client/react';
import { Provider } from 'react-redux';
import { afterEach } from '@jest/globals';
import { createClient } from '../../src/api/apollo.js';
import { createLibraryStore } from '../../src/store/library.js';
import App from '../../src/App';
const clients = [];
afterEach(() => { clients.splice(0).forEach(client => client.stop()); });
export function renderApp(path = '/') {
  window.history.replaceState(null, '', `/#${path}`);
  const client = createClient('http://localhost:5173/graphql');
  const store = createLibraryStore('http://localhost:5173/');
  clients.push(client);
  return { ...render(<Provider store={store}><ApolloProvider client={client}><App /></ApolloProvider></Provider>), client, store };
}
