import { Navigate, useNavigate } from 'react-router-dom';
import Login from '../components/Login';
import { useSession } from '../hooks/useSession';

function LoginPage() {
  const navigate = useNavigate();
  const { token, saveSession } = useSession();

  const handleLoginSuccess = ({ token, user }) => {
    saveSession({ token, user });
    navigate('/dashboard');
  };

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="page-center">
      <div className="page-intro">
        <h1>Acceso seguro</h1>
        <p>Inicia sesion para entrar al dashboard protegido por rol y token.</p>
      </div>
      <Login onSuccess={handleLoginSuccess} />
    </section>
  );
}

export default LoginPage;
