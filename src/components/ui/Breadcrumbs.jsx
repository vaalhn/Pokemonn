import { Link, useLocation } from 'react-router-dom';

const labels = {
  '': 'Inicio',
  login: 'Login',
  registro: 'Registro',
  dashboard: 'Dashboard',
};

function Breadcrumbs() {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);

  return (
    <div className="breadcrumbs">
      <Link to="/" className="crumb-link">
        Inicio
      </Link>
      {parts.map((part, index) => {
        const to = `/${parts.slice(0, index + 1).join('/')}`;
        const isLast = index === parts.length - 1;
        const label = labels[part] || part;

        return (
          <span key={to}>
            {' / '}
            {isLast ? (
              <span className="crumb-current">{label}</span>
            ) : (
              <Link to={to} className="crumb-link">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </div>
  );
}

export default Breadcrumbs;
