import { Link } from 'react-router-dom';
export default function Missing({ title }) {
  return <section className="empty-state"><h1>{title}</h1><p>La información solicitada no está disponible en la biblioteca.</p><Link className="button" to="/">Volver al catálogo</Link></section>;
}
