import { createAsyncThunk, createSlice, configureStore } from '@reduxjs/toolkit';
import { createApiClient } from '../api/restClient.js';
const initialResource = () => ({ items: [], status: 'idle', error: null });
export const fetchGenres = createAsyncThunk('library/genres', async (_, { extra }) => extra.get('api/genres'), {
  condition: (_, { getState }) => !['loading', 'succeeded'].includes(getState().library.genres.status),
});
export const fetchBooks = createAsyncThunk('library/books', async (genreId, { extra }) => extra.get(`api/books?genre=${encodeURIComponent(genreId)}`, { refresh: true }), {
  condition: (genreId, { getState }) => !['loading', 'succeeded'].includes(getState().library.booksByGenre[genreId]?.status),
});
export const fetchUsers = createAsyncThunk('library/users', async (_, { extra }) => extra.get('api/users', { refresh: true }), {
  condition: (_, { getState }) => !['loading', 'succeeded'].includes(getState().library.users.status),
});
const slice = createSlice({
  name: 'library',
  initialState: { selectedGenre: '', genres: initialResource(), booksByGenre: {}, users: initialResource() },
  reducers: { genreSelected(state, action) { state.selectedGenre = action.payload; } },
  extraReducers: builder => {
    builder.addCase(fetchGenres.pending, state => { state.genres.status = 'loading'; state.genres.error = null; });
    builder.addCase(fetchGenres.fulfilled, (state, action) => { state.genres = { items: action.payload, status: 'succeeded', error: null }; if (!state.selectedGenre && action.payload.length) state.selectedGenre = action.payload[0].id; });
    builder.addCase(fetchGenres.rejected, (state, action) => { state.genres.status = 'failed'; state.genres.error = action.error.message; });
    builder.addCase(fetchBooks.pending, (state, action) => { state.booksByGenre[action.meta.arg] = { ...initialResource(), total: 0, status: 'loading' }; });
    builder.addCase(fetchBooks.fulfilled, (state, action) => { state.booksByGenre[action.meta.arg] = { ...action.payload, status: 'succeeded', error: null }; });
    builder.addCase(fetchBooks.rejected, (state, action) => { state.booksByGenre[action.meta.arg].status = 'failed'; state.booksByGenre[action.meta.arg].error = action.error.message; });
    builder.addCase(fetchUsers.pending, state => { state.users.status = 'loading'; state.users.error = null; });
    builder.addCase(fetchUsers.fulfilled, (state, action) => { state.users = { items: action.payload, status: 'succeeded', error: null }; });
    builder.addCase(fetchUsers.rejected, (state, action) => { state.users.status = 'failed'; state.users.error = action.error.message; });
  },
});
export const { genreSelected } = slice.actions;
export function createLibraryStore(baseUrl = new URL(import.meta.env.BASE_URL, window.location.href)) {
  return configureStore({ reducer: { library: slice.reducer }, middleware: getDefault => getDefault({ thunk: { extraArgument: { get: createApiClient(baseUrl) } } }) });
}
