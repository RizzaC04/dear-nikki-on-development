const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const { MongoStore } = require('connect-mongo');
const { rateLimit } = require('express-rate-limit');

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error('MONGODB_URI is required. Add it to .env.local.');
}

const isProduction = process.env.NODE_ENV === 'production';
const sessionSecret = process.env.SESSION_SECRET;
if (isProduction && !sessionSecret) {
  throw new Error('SESSION_SECRET is required in production.');
}
if (!isProduction && !sessionSecret) {
  console.warn('SESSION_SECRET is unset; sessions will expire when the dev server restarts.');
}

const app = express();
const mongoClient = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });
const sessionMaxAge = 14 * 24 * 60 * 60 * 1000;
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

app.disable('x-powered-by');
if (isProduction) app.set('trust proxy', 1);
app.use(express.json({ limit: '25mb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
});
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many accounts created. Please try again later.' },
});

function isEmail(value) {
  return typeof value === 'string'
    && value.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    email: user.email,
  };
}

function startSession(req, userId, rememberMe = false) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) {
        reject(regenerateError);
        return;
      }

      req.session.userId = userId.toString();
      req.session.cookie.maxAge = rememberMe ? sessionMaxAge : null;
      req.session.save((saveError) => {
        if (saveError) reject(saveError);
        else resolve();
      });
    });
  });
}

async function createGoogleUsername(users, email) {
  const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24) || 'nikki-user';
  let username = base;

  while (await users.findOne({ username }, { projection: { _id: 1 } })) {
    username = `${base.slice(0, 19)}-${crypto.randomBytes(2).toString('hex')}`;
  }

  return username;
}

async function startServer() {
  await mongoClient.connect();
  const db = mongoClient.db(process.env.MONGODB_DB || undefined);
  const users = db.collection('users');
  const posts = db.collection('posts');

  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    users.createIndex({ username: 1 }, { unique: true }),
    users.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
    posts.createIndex({ userId: 1, createdAt: -1 }),
  ]);

  app.use(session({
    name: 'nikki.sid',
    secret: sessionSecret || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      client: mongoClient,
      dbName: db.databaseName,
      collectionName: 'sessions',
      ttl: sessionMaxAge / 1000,
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: sessionMaxAge,
    },
  }));

  app.get('/api/auth/me', async (req, res) => {
    if (!req.session.userId || !ObjectId.isValid(req.session.userId)) {
      res.json({ user: null });
      return;
    }

    const user = await users.findOne(
      { _id: new ObjectId(req.session.userId) },
      { projection: { passwordHash: 0 } }
    );
    if (!user) {
      await new Promise((resolve, reject) => {
        req.session.destroy((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
      res.json({ user: null });
      return;
    }

    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/signup', signupLimiter, async (req, res) => {
    const {
      firstName,
      lastName,
      username,
      birthMonth,
      birthDay,
      birthYear,
      email,
      contactNumber,
      password,
    } = req.body || {};

    const cleanFirstName = typeof firstName === 'string' ? firstName.trim() : '';
    const cleanLastName = typeof lastName === 'string' ? lastName.trim() : '';
    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanContactNumber = typeof contactNumber === 'string' ? contactNumber.trim() : '';
    const monthIndex = monthNames.indexOf(birthMonth);
    const day = Number(birthDay);
    const year = Number(birthYear);
    const birthDate = new Date(Date.UTC(year, monthIndex, day));
    const validBirthDate = monthIndex >= 0
      && birthDate.getUTCFullYear() === year
      && birthDate.getUTCMonth() === monthIndex
      && birthDate.getUTCDate() === day
      && birthDate <= new Date();

    if (
      !cleanFirstName || cleanFirstName.length > 50
      || !cleanLastName || cleanLastName.length > 50
      || !/^[a-z0-9._-]{3,30}$/.test(cleanUsername)
      || !isEmail(cleanEmail)
      || !cleanContactNumber || cleanContactNumber.length > 32
      || !validBirthDate
      || typeof password !== 'string'
      || password.length < 8
      || Buffer.byteLength(password, 'utf8') > 72
    ) {
      res.status(400).json({ error: 'Check the form fields and use a password of at least 8 characters.' });
      return;
    }

    try {
      const user = {
        firstName: cleanFirstName,
        lastName: cleanLastName,
        username: cleanUsername,
        birthDate,
        email: cleanEmail,
        contactNumber: cleanContactNumber,
        passwordHash: await bcrypt.hash(password, 12),
        createdAt: new Date(),
      };
      const result = await users.insertOne(user);
      user._id = result.insertedId;

      await startSession(req, user._id);
      res.status(201).json({ user: publicUser(user) });
    } catch (error) {
      if (error.code === 11000) {
        res.status(409).json({ error: 'That email or username is already in use.' });
        return;
      }
      throw error;
    }
  });

  app.post('/api/auth/login', loginLimiter, async (req, res) => {
    const { identifier, password, rememberMe } = req.body || {};
    const cleanIdentifier = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';

    if (!cleanIdentifier || typeof password !== 'string' || password.length > 128) {
      res.status(400).json({ error: 'Enter your email or username and password.' });
      return;
    }

    const user = await users.findOne({
      $or: [{ email: cleanIdentifier }, { username: cleanIdentifier }],
    });
    const passwordMatches = user?.passwordHash
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!passwordMatches) {
      res.status(401).json({ error: 'Incorrect email/username or password.' });
      return;
    }

    await startSession(req, user._id, rememberMe === true);
    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/google', loginLimiter, async (req, res) => {
    const { accessToken } = req.body || {};
    if (typeof accessToken !== 'string' || accessToken.length > 4096) {
      res.status(400).json({ error: 'Google Sign-In failed. Please try again.' });
      return;
    }

    const googleResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!googleResponse.ok) {
      res.status(401).json({ error: 'Google Sign-In failed. Please try again.' });
      return;
    }

    const profile = await googleResponse.json();
    if (
      typeof profile.sub !== 'string'
      || !isEmail(profile.email)
      || profile.email_verified !== true
    ) {
      res.status(401).json({ error: 'Google Sign-In requires a verified email address.' });
      return;
    }

    const email = profile.email.trim().toLowerCase();
    let user = await users.findOne({ googleId: profile.sub });

    if (user && user.email !== email) {
      res.status(409).json({ error: 'This Google account email has changed. Contact support to sign in.' });
      return;
    }

    if (!user) {
      user = await users.findOne({ email });
      if (user?.googleId && user.googleId !== profile.sub) {
        res.status(409).json({ error: 'That email is linked to a different Google account.' });
        return;
      }

      if (!user) {
        const name = typeof profile.name === 'string' ? profile.name.trim().slice(0, 100) : '';
        const givenName = typeof profile.given_name === 'string' ? profile.given_name.trim() : '';
        const familyName = typeof profile.family_name === 'string' ? profile.family_name.trim() : '';
        const newUser = {
          firstName: (givenName || name.split(' ')[0] || 'Nikki').slice(0, 50),
          lastName: (familyName || name.split(' ').slice(1).join(' ') || 'User').slice(0, 50),
          username: await createGoogleUsername(users, email),
          email,
          googleId: profile.sub,
          createdAt: new Date(),
        };
        const result = await users.insertOne(newUser);
        user = { ...newUser, _id: result.insertedId };
      } else {
        await users.updateOne({ _id: user._id }, { $set: { googleId: profile.sub } });
        user.googleId = profile.sub;
      }
    }

    await startSession(req, user._id, true);
    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
      res.clearCookie('nikki.sid');
      res.json({ ok: true });
    });
  });

  function formatPost(doc, currentUserId) {
    return {
      id: doc._id.toString(),
      author: doc.author,
      initials: doc.initials,
      avatar: doc.avatar,
      time: doc.time || 'Just now',
      visibility: doc.visibility || 'My circle',
      feeling: doc.feeling || '',
      title: doc.title,
      body: doc.body,
      image: doc.image || undefined,
      thumbnail: doc.thumbnail || undefined,
      likes: doc.likes ?? 0,
      comments: doc.comments ?? 0,
      type: doc.type || 'photo',
      isOwner: Boolean(currentUserId && doc.userId === currentUserId),
      createdAt: doc.createdAt,
    };
  }

  app.get('/api/posts', async (req, res) => {
    if (!req.session.userId) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const filter = req.query.mine === 'true' ? { userId: req.session.userId } : {};
    const feedPosts = await posts
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ posts: feedPosts.map((doc) => formatPost(doc, req.session.userId)) });
  });

  app.post('/api/posts', async (req, res) => {
    if (!req.session.userId || !ObjectId.isValid(req.session.userId)) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const user = await users.findOne(
      { _id: new ObjectId(req.session.userId) },
      { projection: { firstName: 1, lastName: 1 } }
    );
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const title = typeof req.body?.title === 'string' && req.body.title.trim()
      ? req.body.title.trim().slice(0, 120)
      : 'A little moment';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim().slice(0, 5000) : '';
    const feeling = typeof req.body?.feeling === 'string' ? req.body.feeling.trim().slice(0, 60) : '';
    const image = typeof req.body?.image === 'string' ? req.body.image : undefined;
    const thumbnail = typeof req.body?.thumbnail === 'string' ? req.body.thumbnail : undefined;

    if (!body && !image && !thumbnail) {
      res.status(400).json({ error: 'Please write something or attach media before sharing.' });
      return;
    }

    const fullName = `${user.firstName} ${user.lastName}`.trim();
    const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'NK';

    const doc = {
      userId: req.session.userId,
      author: fullName,
      initials,
      avatar: '/images/Kotone.jpg',
      time: 'Just now',
      visibility: 'My circle',
      feeling,
      title,
      body,
      image,
      thumbnail,
      likes: 0,
      comments: 0,
      type: 'photo',
      createdAt: new Date(),
    };

    const result = await posts.insertOne(doc);
    res.status(201).json({ post: formatPost({ ...doc, _id: result.insertedId }, req.session.userId) });
  });

  app.patch('/api/posts/:id', async (req, res) => {
    if (!req.session.userId) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!ObjectId.isValid(req.params.id)) {
      res.status(400).json({ error: 'Invalid entry ID.' });
      return;
    }

    const title = typeof req.body?.title === 'string' && req.body.title.trim()
      ? req.body.title.trim().slice(0, 120)
      : 'A little moment';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim().slice(0, 5000) : '';
    const feeling = typeof req.body?.feeling === 'string' ? req.body.feeling.trim().slice(0, 60) : '';

    const updateFields = { title, body, feeling, updatedAt: new Date() };
    if (req.body?.image !== undefined) updateFields.image = req.body.image || null;
    if (req.body?.thumbnail !== undefined) updateFields.thumbnail = req.body.thumbnail || null;

    const updated = await posts.findOneAndUpdate(
      { _id: new ObjectId(req.params.id), userId: req.session.userId },
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    if (!updated) {
      res.status(404).json({ error: 'Entry not found.' });
      return;
    }

    res.json({ post: formatPost(updated, req.session.userId) });
  });

  app.delete('/api/posts/:id', async (req, res) => {
    if (!req.session.userId) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!ObjectId.isValid(req.params.id)) {
      res.status(400).json({ error: 'Invalid entry ID.' });
      return;
    }

    const result = await posts.deleteOne({
      _id: new ObjectId(req.params.id),
      userId: req.session.userId,
    });

    if (result.deletedCount === 0) {
      res.status(404).json({ error: 'Entry not found.' });
      return;
    }

    res.json({ ok: true });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error.type === 'entity.too.large') {
      res.status(413).json({ error: 'That photo or video is too large. Please choose a smaller file.' });
      return;
    }

    console.error('API request failed', {
      path: req.path,
      errorName: error.name,
      message: error.message,
    });
    res.status(500).json({
      error: !isProduction && error.message
        ? error.message
        : 'The request could not be completed. Please try again.',
    });
  });

  app.listen(Number(process.env.API_PORT) || 3001, () => {
    console.log(`Nikki API listening on port ${Number(process.env.API_PORT) || 3001}`);
  });
}

startServer().catch((error) => {
  console.error('Nikki API could not start', { errorName: error.name });
  process.exitCode = 1;
});
