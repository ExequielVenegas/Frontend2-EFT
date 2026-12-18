import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGenres, fetchBooks, genreSelected } from '../store/library.js';
import RequestState from '../components/RequestState';
import BookCard from '../components/BookCard';
export default function Catalog() {
  const dispatch = useDispatch();
  const { genres, selectedGenre, booksByGenre } = useSelector(state => state.library);
  const current = booksByGenre[selectedGenre];
  useEffect(() => { dispatch(fetchGenres()); }, [dispatch]);
  useEffect(() => { if (selectedGenre) dispatch(fetchBooks(selectedGenre)); }, [dispatch, selectedGenre]);
  return <><section className="intro"><p className="eyebrow">BIBLIOTECA LECTURAS PARA TODOS</p><h1>Una lectura para cada persona.</h1><p>Consulta el catálogo, la disponibilidad de copias y los préstamos de la biblioteca.</p></section><section aria-labelledby="catalog-title"><div className="section-heading"><h2 id="catalog-title">Catálogo por género</h2>{genres.items.length > 0 && <label className="filter">Género literario<select value={selectedGenre} onChange={event => dispatch(genreSelected(event.target.value))}>{genres.items.map(genre => <option key={genre.id} value={genre.id}>{genre.name}</option>)}</select></label>}</div><RequestState loading={genres.status === 'idle' || genres.status === 'loading'} error={genres.error} retry={() => dispatch(fetchGenres())} label="Cargando géneros…" />{genres.status === 'succeeded' && (genres.items.length === 0 ? <div className="empty-state"><h3>No hay géneros disponibles</h3><p>Vuelve a consultar más tarde.</p></div> : <><RequestState loading={!current || current.status === 'loading'} error={current?.error} retry={() => dispatch(fetchBooks(selectedGenre))} label="Cargando libros…" />{current?.status === 'succeeded' && <><p className="result-count" role="status">{current.items.length} de {current.total} libros del género. Se muestran como máximo 10.</p>{current.items.length ? <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{current.items.slice(0, 10).map(book => <BookCard key={book.id} book={book} />)}</div> : <div className="empty-state"><h3>No hay libros en este género</h3><p>Puedes seleccionar otro género del catálogo.</p></div>}</>}</>)}</section></>;
}
