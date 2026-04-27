import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="card page-center not-found">
      <h1>Error 404</h1>
      <p>La pagina que intentaste abrir no existe o fue movida.</p>
      <p className="muted-text">Verifica la URL o vuelve al inicio para continuar navegando.</p>
      <Link to="/" className="primary-link-btn">
        Volver al inicio
      </Link>
    </section>
  );
}

export default NotFoundPage;
