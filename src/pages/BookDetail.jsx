import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_BOOK } from '../api/queries.js';
import { formatDate, isNotFound } from '../format.js';
import RequestState from '../components/RequestState';
import Missing from '../components/Missing';
export default function BookDetail() {
  const { bookId } = useParams();
  const { data, loading, error, refetch } = useQuery(GET_BOOK, { variables: { id: bookId } });
  if (isNotFound(error)) return <Missing title="Libro no encontrado" />;
  const book = data?.book;
  return <><Link className="back-link" to="/">Todos los libros</Link><RequestState loading={loading} error={error ? 'No pudimos consultar el libro y sus préstamos. Vuelve a intentarlo.' : null} retry={() => { refetch().catch(() => {}); }} label="Cargando libro y préstamos…" />{!loading && !error && book && <><section className="detail-intro"><span className="badge">{book.genre}</span><h1>{book.title}</h1><p>{book.author}</p><p className="isbn">ISBN {book.isbn}</p></section><dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8"><div className="stat"><dt>Copias totales</dt><dd>{book.totalCopies}</dd></div><div className="stat"><dt>Copias disponibles</dt><dd>{book.availableCopies}</dd></div><div className="stat"><dt>Copias prestadas</dt><dd>{book.borrowedCopies}</dd></div></dl><section aria-labelledby="loans-title"><div className="section-heading"><h2 id="loans-title">Préstamos vigentes</h2></div>{book.currentLoans.length ? <div className="grid gap-4 md:grid-cols-2">{book.currentLoans.map(loan => <article className="card" key={loan.id}><h3 className="text-lg font-semibold"><Link to={`/usuarios/${loan.user.id}`}>{loan.user.name}</Link></h3><dl className="facts"><div><dt>Fecha de préstamo</dt><dd>{formatDate(loan.loanDate)}</dd></div><div><dt>Devolución prevista</dt><dd>{formatDate(loan.dueDate)}</dd></div></dl></article>)}</div> : <div className="empty-state"><h3>Este libro no tiene préstamos vigentes</h3><p>Sus copias están disponibles para consulta en la biblioteca.</p></div>}</section></>}</>;
}
