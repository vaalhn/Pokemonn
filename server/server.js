import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
const RAW_MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'desarrollo';
const DEMO_ADMIN_EMAIL = process.env.DEMO_ADMIN_EMAIL;
const DEMO_ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD;
const DEMO_USER_EMAIL = process.env.DEMO_USER_EMAIL;
const DEMO_USER_PASSWORD = process.env.DEMO_USER_PASSWORD;
let isMongoConnected = false;
let mongoReconnectTimer = null;

app.use(cors());
app.use(express.json());

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Usuario'], default: 'Usuario' },
  },
  { timestamps: true },
);

const logSchema = new mongoose.Schema(
  {
    event: { type: String, required: true, trim: true, maxlength: 60 },
    detail: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);

const User = mongoose.model('User', userSchema);
const SecurityLog = mongoose.model('SecurityLog', logSchema);

const posts = [
  { id: 1, title: 'Seguridad en frontend', body: 'Validacion y sanitizacion reducen riesgos.' },
  { id: 2, title: 'Proteccion de rutas', body: 'Controla acceso por token y rol.' },
  { id: 3, title: 'S-SDLC', body: 'Integra seguridad desde analisis hasta pruebas.' },
  { id: 4, title: 'Logs de eventos', body: 'Registra intentos de acceso y errores.' },
];

function getLocalPokemonFallback() {
  return {
    id: 25,
    name: 'pikachu',
    type: 'electric',
    height: 4,
    weight: 60,
    imageUrl:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
    description:
      'No fue posible consultar PokeAPI en este momento. Se muestra una carta local de respaldo.',
  };
}

function sanitizeInput(value) {
  return String(value || '')
    .replace(/[<>"'`;]/g, '')
    .trim();
}

function validateEnvironment() {
  const missing = [];
  if (!JWT_SECRET) missing.push('JWT_SECRET');
  if (!RAW_MONGODB_URI) missing.push('MONGODB_URI');

  if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno requeridas: ${missing.join(', ')}`);
  }
}

function resolveMongoUri(rawUri, dbName) {
  const cleanUri = String(rawUri || '').trim();
  const cleanDbName = sanitizeInput(dbName || 'desarrollo');
  const hasQueryParams = cleanUri.includes('?');
  const beforeQuery = hasQueryParams ? cleanUri.split('?')[0] : cleanUri;

  const pathSegments = beforeQuery.split('/');
  const lastSegment = pathSegments[pathSegments.length - 1];
  const hasDbNameInUri = Boolean(lastSegment) && !lastSegment.includes(':');

  if (hasDbNameInUri) {
    return cleanUri;
  }

  const normalizedBase = cleanUri.endsWith('/') ? cleanUri.slice(0, -1) : cleanUri;
  if (hasQueryParams) {
    const query = cleanUri.slice(cleanUri.indexOf('?'));
    return `${normalizedBase}/${cleanDbName}${query}`;
  }

  return `${normalizedBase}/${cleanDbName}`;
}

async function addLog(event, detail) {
  try {
    await SecurityLog.create({ event, detail });
  } catch {
    // Evita romper flujos por errores de logging
  }
}

async function createSafeErrorResponse(res, status, internalMessage) {
  await addLog('error', internalMessage);
  return res.status(status).json({ error: 'No fue posible completar la operacion.' });
}

function requireDatabase(res) {
  if (!isMongoConnected) {
    return res.status(503).json({
      error: 'Base de datos no disponible en este momento. Intenta de nuevo en unos segundos.',
    });
  }
  return null;
}

function authMiddleware(req, res, next) {
  const authHeader = req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    addLog('access_denied', 'Intento sin token');
    return res.status(401).json({ error: 'No autorizado.' });
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    addLog('access_denied', 'Token invalido o expirado');
    return res.status(401).json({ error: 'Token invalido.' });
  }
}

app.post('/api/register', async (req, res) => {
  const dbError = requireDatabase(res);
  if (dbError) return dbError;

  try {
    const name = sanitizeInput(req.body.name);
    const email = sanitizeInput(req.body.email).toLowerCase();
    const password = sanitizeInput(req.body.password);
    const role = sanitizeInput(req.body.role) === 'Admin' ? 'Admin' : 'Usuario';

    if (!name || !email || !password) {
      await addLog('register_failed', 'Datos incompletos');
      return res.status(400).json({ error: 'Campos obligatorios incompletos.' });
    }

    if (!EMAIL_REGEX.test(email) || !PASSWORD_REGEX.test(password)) {
      await addLog('register_failed', `Validacion no superada para ${email}`);
      return res.status(400).json({ error: 'Datos con formato invalido.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      await addLog('register_failed', `Correo duplicado ${email}`);
      return res.status(409).json({ error: 'El correo ya existe.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, passwordHash, role });
    await addLog('register_success', `Registro ${email} con rol ${role}`);

    return res.status(201).json({
      user: { id: newUser._id.toString(), email: newUser.email, role: newUser.role, name: newUser.name },
    });
  } catch {
    return createSafeErrorResponse(res, 500, 'Error interno en registro');
  }
});

app.post('/api/login', async (req, res) => {
  const dbError = requireDatabase(res);
  if (dbError) return dbError;

  try {
    const email = sanitizeInput(req.body.email).toLowerCase();
    const password = sanitizeInput(req.body.password);

    if (!EMAIL_REGEX.test(email) || !PASSWORD_REGEX.test(password)) {
      await addLog('login_failed', `Formato invalido para ${email || 'email vacio'}`);
      return res.status(400).json({ error: 'Credenciales invalidas.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      await addLog('login_failed', `Usuario inexistente ${email}`);
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      await addLog('login_failed', `Password incorrecto para ${email}`);
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const token = jwt.sign({ id: user._id.toString(), role: user.role, name: user.name }, JWT_SECRET, {
      expiresIn: '2h',
    });

    await addLog('login_success', `${email} autenticado como ${user.role}`);

    return res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        role: user.role,
        email: user.email,
      },
    });
  } catch {
    return createSafeErrorResponse(res, 500, 'Error interno en login');
  }
});

app.get('/api/posts', (_req, res) => {
  addLog('posts_access', 'Consulta de posts');
  res.json(posts);
});

app.get('/api/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
  return res.json({
    api: 'ok',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: dbStatus,
    databaseReadyState: dbState,
    databaseName: mongoose.connection.name || MONGODB_DB_NAME,
    mongoConnected: isMongoConnected,
  });
});

app.get('/api/pokemon/card', async (_req, res) => {
  const shouldFail = _req.query?.fail === '1';
  if (shouldFail) {
    await addLog('pokemon_failed_forced', 'Fallo simulado de API Pokemon para validar UI de error');
    return res.status(503).json({ error: 'Fallo simulado de API Pokemon.' });
  }

  try {
    const randomId = Math.floor(Math.random() * 151) + 1;
    const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomId}`);
    if (pokemonResponse.ok) {
      const pokemonData = await pokemonResponse.json();
      await addLog('pokemon_success', `Pokemon consultado con id ${pokemonData.id}`);

      return res.json({
        id: pokemonData.id,
        name: pokemonData.name,
        type: pokemonData.types?.[0]?.type?.name || 'unknown',
        height: pokemonData.height,
        weight: pokemonData.weight,
        imageUrl:
          pokemonData.sprites?.other?.official_artwork?.front_default ||
          pokemonData.sprites?.front_default,
        spriteUrl: pokemonData.sprites?.front_default,
        description: 'Carta generada en vivo desde PokeAPI.',
        source: 'pokeapi',
        fallbackUsed: false,
      });
    }

    // Fallback externo: endpoint publico y estable
    const fallbackUrl = 'https://pokeapi.co/api/v2/pokemon/pikachu';
    const fallbackResponse = await fetch(fallbackUrl);
    if (!fallbackResponse.ok) {
      await addLog(
        'pokemon_failed',
        `Pokemon random fallo (${pokemonResponse.status}) y fallback fallo (${fallbackResponse.status})`,
      );
      return res.json({
        ...getLocalPokemonFallback(),
        source: 'local_fallback',
        fallbackUsed: true,
      });
    }

    const fallbackData = await fallbackResponse.json();
    if (!fallbackData?.id) {
      await addLog(
        'pokemon_failed',
        `Fallback Pokemon sin contenido util tras fallo random ${pokemonResponse.status}`,
      );
      return res.json({
        ...getLocalPokemonFallback(),
        source: 'local_fallback',
        fallbackUsed: true,
      });
    }

    await addLog(
      'pokemon_fallback_success',
      `Fallback Pokemon usado por fallo random ${pokemonResponse.status}`,
    );

    return res.json({
      id: fallbackData.id,
      name: fallbackData.name,
      type: fallbackData.types?.[0]?.type?.name || 'electric',
      height: fallbackData.height,
      weight: fallbackData.weight,
      imageUrl:
        fallbackData.sprites?.other?.official_artwork?.front_default || fallbackData.sprites?.front_default,
      spriteUrl: fallbackData.sprites?.front_default,
      description: 'Contenido obtenido desde fallback de PokeAPI.',
      source: 'pokeapi_fallback',
      fallbackUsed: true,
    });
  } catch {
    await addLog('pokemon_failed', 'Error interno en consulta Pokemon, aplicado fallback local');
    return res.json({
      ...getLocalPokemonFallback(),
      source: 'local_fallback',
      fallbackUsed: true,
    });
  }
});

app.get('/api/logs', authMiddleware, async (req, res) => {
  const dbError = requireDatabase(res);
  if (dbError) return dbError;

  if (req.user.role !== 'Admin') {
    await addLog('access_denied', `Usuario ${req.user.name} sin permisos de logs`);
    return res.status(403).json({ error: 'Acceso denegado.' });
  }

  const logs = await SecurityLog.find().sort({ createdAt: -1 }).limit(30).lean();
  return res.json({
    logs: logs.map((log) => ({
      id: log._id.toString(),
      event: log.event,
      detail: log.detail,
      timestamp: log.createdAt,
    })),
  });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

async function ensureSeedUsers() {
  const hasFullDemoCredentials =
    DEMO_ADMIN_EMAIL &&
    DEMO_ADMIN_PASSWORD &&
    DEMO_USER_EMAIL &&
    DEMO_USER_PASSWORD;

  if (!hasFullDemoCredentials) {
    console.log('Seed de usuarios demo omitido: faltan variables DEMO_* en .env');
    return;
  }

  const adminEmail = sanitizeInput(DEMO_ADMIN_EMAIL).toLowerCase();
  const adminPassword = sanitizeInput(DEMO_ADMIN_PASSWORD);
  const userEmail = sanitizeInput(DEMO_USER_EMAIL).toLowerCase();
  const userPassword = sanitizeInput(DEMO_USER_PASSWORD);

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await User.create({
      name: 'Admin Demo',
      email: adminEmail,
      passwordHash,
      role: 'Admin',
    });
  }

  const existingUser = await User.findOne({ email: userEmail });
  if (!existingUser) {
    const passwordHash = await bcrypt.hash(userPassword, 10);
    await User.create({
      name: 'Usuario Demo',
      email: userEmail,
      passwordHash,
      role: 'Usuario',
    });
  }
}

async function connectMongoWithRetry(mongoUri) {
  try {
    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
      return;
    }

    await mongoose.connect(mongoUri);
    isMongoConnected = true;
    console.log(`MongoDB conectado en: ${mongoUri}`);
    await ensureSeedUsers();
  } catch (error) {
    isMongoConnected = false;
    console.error(`No se pudo conectar a MongoDB: ${error.message}`);

    if (!mongoReconnectTimer) {
      mongoReconnectTimer = setInterval(() => {
        if (!isMongoConnected) {
          connectMongoWithRetry(mongoUri);
        }
      }, 10000);
      console.log('Reintento de conexion a MongoDB cada 10 segundos.');
    }
  }
}

async function startServer() {
  try {
    validateEnvironment();
    mongoose.set('strictQuery', true);
    const mongoUri = resolveMongoUri(RAW_MONGODB_URI, MONGODB_DB_NAME);

    mongoose.connection.on('disconnected', () => {
      isMongoConnected = false;
    });
    mongoose.connection.on('connected', () => {
      isMongoConnected = true;
      if (mongoReconnectTimer) {
        clearInterval(mongoReconnectTimer);
        mongoReconnectTimer = null;
      }
    });

    app.listen(PORT, () => {
      console.log(`API local disponible en http://localhost:${PORT}`);
    });

    await connectMongoWithRetry(mongoUri);
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();
