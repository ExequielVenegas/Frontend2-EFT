import { useEffect } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import Catalog from './pages/Catalog';
import BookDetail from './pages/BookDetail';
import Users from './pages/Users';
import UserDetail from './pages/UserDetail';
import Missing from './components/Missing';
function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { document.title = `${pathname === '/' ? 'Catálogo' : pathname.startsWith('/libros/') ? 'Detalle del libro' : pathname.startsWith('/usuarios') ? 'Usuarios y préstamos' : 'Página no encontrada'} | Lecturas para Todos`; window.scrollTo(0, 0); }, [pathname]);
  return <><a className="skip-link" href="#contenido" onClick={event => { event.preventDefault(); document.getElementById('contenido').focus(); }}>Saltar al contenido</a><header className="header"><Link className="brand" to="/" aria-label="Lecturas para Todos, ir al inicio"><span className="brand-icon" aria-hidden="true">L</span><span>Lecturas para Todos<small>BIBLIOTECA</small></span></Link><nav aria-label="Navegación principal"><NavLink to="/" end>Catálogo</NavLink><NavLink to="/usuarios">Usuarios y préstamos</NavLink></nav></header><main id="contenido" tabIndex={-1}><p className="demo-notice">Biblioteca de demostración: personas, préstamos e ISBN de muestra. Toda la información es de consulta.</p><Routes><Route path="/" element={<Catalog />} /><Route path="/libros/:bookId" element={<BookDetail />} /><Route path="/usuarios" element={<Users />} /><Route path="/usuarios/:userId" element={<UserDetail />} /><Route path="*" element={<Missing title="Esta página no existe" />} /></Routes></main><footer><span>Lecturas para Todos</span><span>Catálogo y préstamos en un solo lugar.</span></footer></>;
}
export default function App() { return <HashRouter><Layout /></HashRouter>; }
