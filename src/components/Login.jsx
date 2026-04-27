import { useState } from 'react';
import { loginRequest } from '../services/api';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../utils/validation';

function Login({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Correo no valido.');
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError('La contrasena debe tener minimo 6 caracteres, una letra y un numero.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginRequest({ email, password });
      onSuccess(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleLogin}>
      <h2>Iniciar Sesion</h2>
      <p className="muted-text">Usa tus credenciales registradas para acceder.</p>
      <label htmlFor="login-email">Correo electronico</label>
      <input
        id="login-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <label htmlFor="login-password">Contrasena</label>
      <input
        id="login-password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      {error ? <p className="error-text">{error}</p> : null}

      <button type="submit" disabled={loading}>
        {loading ? 'Validando...' : 'Entrar'}
      </button>
    </form>
  );
}

export default Login;