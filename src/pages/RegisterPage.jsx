import { useState } from 'react';
import { registerRequest } from '../services/api';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../utils/validation';

function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Usuario');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!name.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Correo no valido.');
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError('La contrasena debe tener minimo 6 caracteres, una letra y un numero.');
      return;
    }

    try {
      const data = await registerRequest({
        name,
        email,
        password,
        role,
      });
      setMessage(`Usuario ${data.user.email} registrado correctamente.`);
      setName('');
      setEmail('');
      setPassword('');
      setRole('Usuario');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="page-center">
      <div className="page-intro">
        <h1>Crear cuenta</h1>
        <p>Registra usuarios con validaciones y rol de acceso.</p>
      </div>
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Registro</h2>

        <label htmlFor="reg-name">Nombre</label>
        <input
          id="reg-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label htmlFor="reg-email">Correo electronico</label>
        <input
          id="reg-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="reg-password">Contraseña</label>
        <input
          id="reg-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <label htmlFor="reg-role">Rol</label>
        <select id="reg-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="Usuario">Usuario</option>
          <option value="Admin">Admin</option>
        </select>

        {error ? <p className="error-text">{error}</p> : null}
        {message ? <p className="ok-text">{message}</p> : null}

        <button type="submit">Registrar</button>
      </form>
    </section>
  );
}

export default RegisterPage;
