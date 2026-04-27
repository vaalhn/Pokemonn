import { useCallback, useEffect, useState } from 'react';
import {
  getHealthRequest,
  getPokemonCardRequest,
  getPokemonCardWithForcedFailureRequest,
} from '../services/api';

function HomePage() {
  const [pokemon, setPokemon] = useState(null);
  const [pokemonError, setPokemonError] = useState('');
  const [loadingPokemon, setLoadingPokemon] = useState(false);
  const [simulatePokemonFailure, setSimulatePokemonFailure] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [loadingHealth, setLoadingHealth] = useState(false);

  const loadPokemonData = useCallback(async (forceFailure = false) => {
    setLoadingPokemon(true);
    setPokemonError('');
    try {
      const data = forceFailure
        ? await getPokemonCardWithForcedFailureRequest()
        : await getPokemonCardRequest();
      setPokemon(data);
    } catch (requestError) {
      setPokemonError(requestError.message);
      setPokemon(null);
    } finally {
      setLoadingPokemon(false);
    }
  }, []);

  const loadHealthData = useCallback(async () => {
    setLoadingHealth(true);
    setHealthError('');
    try {
      const data = await getHealthRequest();
      setHealth(data);
    } catch (requestError) {
      setHealthError(requestError.message);
      setHealth(null);
    } finally {
      setLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    loadPokemonData(false);
    loadHealthData();
  }, [loadPokemonData, loadHealthData]);

  const handlePokemonReload = async () => {
    await loadPokemonData(simulatePokemonFailure);
  };

  return (
    <section className="page-stack">
      <div className="hero card">
        <p className="hero-tag">Experiencia Pokemon</p>
        <h1>Centro Pokemon con PokeAPI</h1>
        <p>
          Descubre cartas Pokemon en tiempo real con una interfaz moderna, estados claros de carga
          y una experiencia visual inspirada en el universo Pokemon.
        </p>
      </div>

      <div className="grid-3">
        <article className="card">
          <h2>1. Carta en vivo</h2>
          <p>
            Cada recarga trae un Pokemon aleatorio con su arte oficial, tipo y estadisticas basicas.
          </p>
        </article>

        <article className="card">
          <h2>2. Modo entrenador</h2>
          <p>
            Interactua con la tarjeta, revisa detalles clave y manten la informacion siempre fresca.
          </p>
        </article>

        <article className="card">
          <h2>3. Sistema fail-safe</h2>
          <p>
            Si la API falla, la vista mantiene una experiencia estable con respaldo automatico.
          </p>
        </article>
      </div>

      <div className="card">
        <div className="api-overview-header">
          <div>
            <p className="hero-tag">Estado General</p>
            <h2>Estado de servicios del sistema</h2>
          </div>
          <button type="button" className="secondary-btn" onClick={loadHealthData} disabled={loadingHealth}>
            {loadingHealth ? 'Verificando...' : 'Verificar estado'}
          </button>
        </div>
        {healthError ? <p className="error-text">{healthError}</p> : null}
        {health ? (
          <div className="api-overview-grid">
            <span className={`api-status ${health.mongoConnected ? 'api-status-ok' : 'api-status-error'}`}>
              Base de datos: {health.database}
            </span>
            <span className="nasa-meta-chip">API: {health.api}</span>
            <span className="nasa-meta-chip">DB: {health.databaseName}</span>
            <span className="nasa-meta-chip">ReadyState: {health.databaseReadyState}</span>
          </div>
        ) : null}
        <p className="muted-text">Servicios activos.</p>
      </div>

      <div className="card nasa-card pokemon-card">
        <div className="nasa-header">
          <div>
            <p className="nasa-kicker">PokeAPI</p>
            <h2>Pokedex dinamica en vivo</h2>
            <p className="muted-text">Explora datos de Pokemon con un estilo visual mas atractivo y claro.</p>
          </div>
          <button
            type="button"
            onClick={handlePokemonReload}
            disabled={loadingPokemon}
            className="nasa-refresh-btn"
          >
            {loadingPokemon ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>
        <label className="nasa-toggle">
          <input
            type="checkbox"
            checked={simulatePokemonFailure}
            onChange={(event) => setSimulatePokemonFailure(event.target.checked)}
          />
          Simular fallo de carga
        </label>
        {pokemonError ? <p className="error-text">{pokemonError}</p> : null}
        {!pokemonError && pokemon?.fallbackUsed ? (
          <p className="api-status api-status-fallback">API en modo fallback ({pokemon.source})</p>
        ) : null}
        {!pokemonError && pokemon && !pokemon.fallbackUsed ? (
          <p className="api-status api-status-ok">API operativa: respuesta de PokeAPI</p>
        ) : null}
        {pokemon ? (
          <div className="nasa-grid nasa-panel">
            <div className="nasa-meta-grid">
              <span className="nasa-meta-chip">ID: {pokemon.id}</span>
              <span className="nasa-meta-chip">Tipo: {pokemon.type}</span>
              <span className="nasa-meta-chip">Origen: {pokemon.source}</span>
            </div>
            <h3 className="nasa-title pokemon-name">{pokemon.name}</h3>
            {pokemon.imageUrl ? <img className="nasa-image" src={pokemon.imageUrl} alt={pokemon.name} /> : null}
            <p className="nasa-description">{pokemon.description}</p>
            <div className="nasa-meta-grid">
              <span className="nasa-meta-chip">Altura: {pokemon.height}</span>
              <span className="nasa-meta-chip">Peso: {pokemon.weight}</span>
            </div>
            <a className="nasa-link" href={pokemon.spriteUrl || pokemon.imageUrl} target="_blank" rel="noreferrer">
              Ver sprite original
            </a>
          </div>
        ) : null}
      </div>

    </section>
  );
}

export default HomePage;
