import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { GET_USER } from '../api/queries.js';
import { formatDate, isNotFound } from '../format.js';
import RequestState from '../components/RequestState';
import Missing from '../components/Missing';
export default function UserDetail() {
  const { userId } = useParams();
  const { data, loading, error, refetch } = useQuery(GET_USER, { variables: { id: userId } });
  if (isNotFound(error)) return <Missing title="Usuario no encontrado" />;
  const user = data?.user;
  return <><Link className="back-link" to="/usuarios">Todos los usuarios</Link><RequestState loading={loading} error={error ? 'No pudimos consultar los préstamos del usuario. Vuelve a intentarlo.' : null} retry={() => { refetch().catch(() => {}); }} label="Cargando préstamos del usuario…" />{!loading && !error && user && <><section className="detail-intro"><p className="eyebrow">FICHA DEL USUARIO</p><h1>{user.name}</h1><p>{user.activeLoans} préstamos vigentes · {user.totalLoans} préstamos registrados</p></section><section aria-labelledby="history-title"><div className="section-heading"><h2 id="history-title">Libros solicitados en préstamo</h2></div>{user.loans.length ? <div className="grid gap-5 md:grid-cols-2">{user.loans.map(loan => <article className="card" key={loan.id}><span className={`badge ${loan.returnedOn ? 'returned' : ''}`}>{loan.returnedOn ? 'Devuelto' : 'Préstamo vigente'}</span><h3 className="text-xl font-semibold mt-4"><Link to={`/libros/${loan.book.id}`}>{loan.book.title}</Link></h3><p className="muted mt-2">{loan.book.author}</p><p className="isbn mt-2">ISBN {loan.book.isbn}</p><dl className="facts"><div><dt>Fecha de préstamo</dt><dd>{formatDate(loan.loanDate)}</dd></div><div><dt>Devolución prevista</dt><dd>{formatDate(loan.dueDate)}</dd></div>{loan.returnedOn && <div><dt>Devuelto el</dt><dd>{formatDate(loan.returnedOn)}</dd></div>}</dl></article>)}</div> : <div className="empty-state"><h3>Este usuario no tiene préstamos registrados</h3><p>No hay libros asociados a esta persona.</p></div>}</section></>}</>;
}
