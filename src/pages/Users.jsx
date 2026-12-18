import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../store/library.js';
import RequestState from '../components/RequestState';
export default function Users() {
  const dispatch = useDispatch();
  const users = useSelector(state => state.library.users);
  useEffect(() => { dispatch(fetchUsers()); }, [dispatch]);
  return <><section className="intro"><p className="eyebrow">COMUNIDAD LECTORA</p><h1>Usuarios y préstamos</h1><p>Consulta los libros prestados a cada persona y sus fechas de devolución.</p></section><RequestState loading={users.status === 'idle' || users.status === 'loading'} error={users.error} retry={() => dispatch(fetchUsers())} label="Cargando usuarios…" />{users.status === 'succeeded' && (users.items.length ? <div className="grid gap-5 sm:grid-cols-2">{users.items.map(user => <article className="card" key={user.id}><h2 className="text-xl font-semibold">{user.name}</h2><p className="muted mt-3 mb-5">{user.activeLoans} préstamos vigentes · {user.totalLoans} préstamos registrados</p><Link className="button" to={`/usuarios/${user.id}`}>Ver préstamos</Link></article>)}</div> : <div className="empty-state"><h2>No hay usuarios registrados</h2><p>El listado de usuarios está vacío.</p></div>)}</>;
}
