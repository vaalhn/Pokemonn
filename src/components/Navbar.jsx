import { NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

function Navbar() {
  const { user, clearSession } = useSession();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
      
        <span>Pokedex</span>
      </div>
      <div className="navbar-links">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          Inicio
        </NavLink>
        <NavLink to="/login" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          Inicio de sesión
        </NavLink>
        <NavLink
          to="/registro"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          Registro
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          Dashboard
        </NavLink>
      </div>
      <div className="navbar-session">
        {user ? (
          <>
            <span className="user-chip">
              {user.name} <strong>{user.role}</strong>
            </span>
            <button type="button" className="secondary-btn" onClick={handleLogout}>
              Cerrar sesion
            </button>
          </>
        ) : (
          <span>Invitado</span>
        )}
      </div>
    </nav>
  );
}

export default Navbar;