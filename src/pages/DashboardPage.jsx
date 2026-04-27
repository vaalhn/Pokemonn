import { useEffect, useState } from 'react';
import Posts from '../components/Nuevo';
import { getHealthRequest, getSecurityLogsRequest } from '../services/api';
import { useSession } from '../hooks/useSession';

function DashboardPage() {
  const { user } = useSession();
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');

  useEffect(() => {
    const loadHealth = async () => {
      try {
        const data = await getHealthRequest();
        setHealth(data);
      } catch (requestError) {
        setHealthError(requestError.message);
      }
    };

    const loadLogs = async () => {
      try {
        const data = await getSecurityLogsRequest();
        setLogs(data.logs);
      } catch (requestError) {
        setError(requestError.message);
      }
    };

    loadHealth();
    if (user?.role === 'Admin') {
      loadLogs();
    }
  }, [user]);

  return (
    <section className="page-stack">
      <h1>Dashboard protegido</h1>
      <p>
        Bienvenido, {user?.name}. Tu rol es:{' '}
        <span className={`role-badge ${user?.role === 'Admin' ? 'admin' : 'user'}`}>{user?.role}</span>.
      </p>

      <Posts />
      <div className="card">
        <h2>Estado del sistema</h2>
        {healthError ? <p className="error-text">{healthError}</p> : null}
        {health ? (
          <div className="nasa-meta-grid">
            <span className={`api-status ${health.mongoConnected ? 'api-status-ok' : 'api-status-error'}`}>
              Base de datos: {health.database}
            </span>
            <span className="nasa-meta-chip">API: {health.api}</span>
            <span className="nasa-meta-chip">DB: {health.databaseName}</span>
            <span className="nasa-meta-chip">ReadyState: {health.databaseReadyState}</span>
          </div>
        ) : null}
      </div>

      {user?.role === 'Admin' ? (
        <div className="card">
          <h2>Logs de seguridad</h2>
          {error ? <p className="error-text">{error}</p> : null}
          <ul className="log-list">
            {logs.map((log) => (
              <li key={log.id}>
                <strong>{new Date(log.timestamp).toLocaleString()}</strong>
                <span>{log.event}</span>
                <p>{log.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="card">
          <h2>Vista de usuario</h2>
          <p>Solo los administradores pueden consultar logs de seguridad.</p>
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
