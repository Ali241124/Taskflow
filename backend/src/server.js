const express = require('express');
const cors = require('cors');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = require('./db');
const passport = require('./config/passport');
const { validateRequest, schemas } = require('./middleware/validation');

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// ─── CORS ────────────────────────────────────────────────────────────
// Supports multiple origins: local dev + deployed Firebase URL
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'taskflow-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    // In production (HTTPS via Firebase/Cloud Run): secure + sameSite none
    // for cross-origin cookie forwarding through the CDN proxy.
    // In local dev (HTTP): secure false + sameSite lax.
    secure: isProduction,
    httpOnly: true, 
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000  // 30 days
  },
};

// Use PostgreSQL session store if DATABASE_URL is available
if (process.env.DATABASE_URL) {
  sessionConfig.store = new pgSession({
    pool: pool,
    tableName: 'session'
  });
}

app.use(session(sessionConfig));
app.use(passport.initialize());
app.use(passport.session());

// ─── Auth Routes ────────────────────────────────────────────────────
app.post('/api/auth/register', validateRequest(schemas.register), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user exists
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email.toLowerCase().trim(), hash]
    );

    res.status(201).json({ message: 'Registration successful! Please login.', user: result.rows[0] });
  } catch (err) { 
    console.error(err);
    res.status(500).json({ message: 'Server error.' }); 
  }
});

app.post('/api/auth/login', validateRequest(schemas.login), (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (!user) return res.status(401).json({ message: info.message || 'Login failed.' });
    
    req.logIn(user, (err) => {
      if (err) return res.status(500).json({ message: 'Server error.' });
      return res.json({ message: 'Login successful!', user: { id: user.id, name: user.name, email: user.email } });
    });
  })(req, res, next);
});

app.get('/api/auth/me', (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ user: null });
  res.json({ user: req.user });
});

app.post('/api/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed.' });
    res.json({ message: 'Logged out.' });
  });
});

// ─── Auth Middleware ────────────────────────────────────────────────
const requireAuth = (req, res, next) => {
  if (!req.isAuthenticated()) return res.status(401).json({ message: 'Unauthorized' });
  next();
};

// ─── Team Routes ────────────────────────────────────────────────────
app.get('/api/teams', requireAuth, async (req, res) => {
  try {
    const query = `
      SELECT t.*, u.name as owner_name,
        (SELECT COUNT(*) FROM team_members tm WHERE tm.team_id = t.id) as member_count,
        (SELECT COUNT(*) FROM tasks tk WHERE tk.team_id = t.id) as task_count
      FROM teams t
      JOIN team_members tm ON tm.team_id = t.id
      JOIN users u ON u.id = t.created_by
      WHERE tm.user_id = $1
    `;
    const { rows } = await pool.query(query, [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/teams', requireAuth, validateRequest(schemas.team), async (req, res) => {
  try {
    const { name, description } = req.body;
    
    await pool.query('BEGIN');
    const insertTeam = 'INSERT INTO teams (name, description, created_by) VALUES ($1, $2, $3) RETURNING *';
    const teamRes = await pool.query(insertTeam, [name, description, req.user.id]);
    const newTeam = teamRes.rows[0];

    await pool.query('INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)', [newTeam.id, req.user.id]);
    await pool.query('COMMIT');
    
    res.status(201).json(newTeam);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/teams/:id', requireAuth, async (req, res) => {
  try {
    const teamId = parseInt(req.params.id);
    
    // Ensure user is part of team
    const membership = await pool.query('SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2', [teamId, req.user.id]);
    if (membership.rows.length === 0) return res.status(403).json({ message: 'Forbidden' });

    const teamQ = await pool.query('SELECT t.*, u.name as owner_name FROM teams t JOIN users u ON u.id = t.created_by WHERE t.id = $1', [teamId]);
    if (teamQ.rows.length === 0) return res.status(404).json({ message: 'Team not found.' });
    
    const membersQ = await pool.query(`
      SELECT u.id, u.name, u.email 
      FROM users u JOIN team_members tm ON tm.user_id = u.id 
      WHERE tm.team_id = $1
    `, [teamId]);

    const tasksQ = await pool.query(`
      SELECT t.*, u.name as assigned_to_name 
      FROM tasks t LEFT JOIN users u ON t.assigned_to = u.id 
      WHERE t.team_id = $1
    `, [teamId]);

    res.json({
      ...teamQ.rows[0],
      members: membersQ.rows,
      tasks: tasksQ.rows,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/teams/:id', requireAuth, validateRequest(schemas.team), async (req, res) => {
  try {
    const { name, description } = req.body;
    const teamId = parseInt(req.params.id);
    const { rows } = await pool.query('UPDATE teams SET name = $1, description = $2 WHERE id = $3 AND created_by = $4 RETURNING *', [name, description, teamId, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Team not found or unauthorized' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/teams/:id', requireAuth, async (req, res) => {
  try {
    const teamId = parseInt(req.params.id);
    const { rowCount } = await pool.query('DELETE FROM teams WHERE id = $1 AND created_by = $2', [teamId, req.user.id]);
    if (rowCount === 0) return res.status(404).json({ message: 'Team not found or unauthorized' });
    res.json({ message: 'Team deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/teams/:id/members', requireAuth, async (req, res) => {
  try {
    const teamId = parseInt(req.params.id);
    const { email } = req.body;
    
    // Ensure acting user is part of team
    const authCheck = await pool.query('SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2', [teamId, req.user.id]);
    if (authCheck.rows.length === 0) return res.status(403).json({ message: 'Forbidden' });

    let userQ = await pool.query('SELECT id, name, email FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    let userToAdd;

    if (userQ.rows.length === 0) {
      // Auto-create stub user for demo purposes
      const hash = await bcrypt.hash('password123', 10);
      const name = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      const insertUser = await pool.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email', [name, email.toLowerCase().trim(), hash]);
      userToAdd = insertUser.rows[0];
    } else {
      userToAdd = userQ.rows[0];
    }

    // Check existing membership
    const existCheck = await pool.query('SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2', [teamId, userToAdd.id]);
    if (existCheck.rows.length > 0) return res.status(409).json({ message: 'User is already a member.' });

    await pool.query('INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)', [teamId, userToAdd.id]);
    res.json({ message: 'Member added.', member: userToAdd });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/teams/:id/members/:userId', requireAuth, async (req, res) => {
  try {
    const teamId = parseInt(req.params.id);
    const memberId = parseInt(req.params.userId);

    const teamCheck = await pool.query('SELECT created_by FROM teams WHERE id = $1', [teamId]);
    if (teamCheck.rows.length === 0) return res.status(404).json({ message: 'Team not found' });
    if (teamCheck.rows[0].created_by !== req.user.id) return res.status(403).json({ message: 'Only team creator can remove members' });

    await pool.query('DELETE FROM team_members WHERE team_id = $1 AND user_id = $2', [teamId, memberId]);
    res.json({ message: 'Member removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Task Routes ────────────────────────────────────────────────────
app.get('/api/tasks', requireAuth, async (req, res) => {
  try {
    let queryParams = [req.user.id];
    let queryStr = `
      SELECT t.*, u.name as assigned_to_name, tm.name as team_name
      FROM tasks t
      JOIN teams tm ON t.team_id = tm.id
      JOIN team_members tmem ON tmem.team_id = tm.id
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE tmem.user_id = $1
    `;
    
    let paramIndex = 2;
    if (req.query.status) {
      queryStr += ` AND t.status = $${paramIndex++}`;
      queryParams.push(req.query.status);
    }
    if (req.query.priority) {
      // NOTE: Schema doesn't actually have priority, we may want to skip it or alter schema. Skipping for strict schema compat.
      // Ignoring priority to match the provided schema.sql
    }
    if (req.query.team_id) {
      queryStr += ` AND t.team_id = $${paramIndex++}`;
      queryParams.push(parseInt(req.query.team_id));
    }

    const { rows } = await pool.query(queryStr, queryParams);
    
    // Handle search filtering post-query (could be done in SQL, but simpler here for description text matching)
    let finalTasks = rows;
    if (req.query.search) {
      const s = req.query.search.toLowerCase();
      finalTasks = finalTasks.filter(t => t.title.toLowerCase().includes(s) || (t.description && t.description.toLowerCase().includes(s)));
    }

    res.json(finalTasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/tasks', requireAuth, validateRequest(schemas.task), async (req, res) => {
  try {
    const { title, description, status, team_id, assigned_to, due_date } = req.body;
    
    const insertQ = `
      INSERT INTO tasks (title, description, status, team_id, assigned_to, due_date)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `;
    const { rows } = await pool.query(insertQ, [title, description, status, team_id, assigned_to || req.user.id, due_date]);
    
    // Enrich with names
    const enriched = await pool.query(`
      SELECT t.*, u.name as assigned_to_name, tm.name as team_name
      FROM tasks t
      JOIN teams tm ON t.team_id = tm.id
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.id = $1
    `, [rows[0].id]);

    res.status(201).json(enriched.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/tasks/:id', requireAuth, async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { title, description, status, team_id, assigned_to, due_date } = req.body;
    
    const updateQ = `
      UPDATE tasks 
      SET title = COALESCE($1, title), 
          description = COALESCE($2, description), 
          status = COALESCE($3, status), 
          team_id = COALESCE($4, team_id), 
          assigned_to = COALESCE($5, assigned_to), 
          due_date = COALESCE($6, due_date)
      WHERE id = $7 RETURNING *
    `;
    const { rows } = await pool.query(updateQ, [title, description, status, team_id, assigned_to, due_date, taskId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Task not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/tasks/:id', requireAuth, async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [taskId]);
    if (rowCount === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Dashboard Stats ────────────────────────────────────────────────
app.get('/api/dashboard/stats', requireAuth, async (req, res) => {
  try {
    const statsQ = await pool.query(`
      SELECT 
        COUNT(*) as total_tasks,
        SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN t.status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN t.due_date < CURRENT_DATE AND t.status != 'Completed' THEN 1 ELSE 0 END) as overdue
      FROM tasks t
      JOIN team_members tm ON t.team_id = tm.team_id
      WHERE tm.user_id = $1
    `, [req.user.id]);
    
    const teamsQ = await pool.query('SELECT COUNT(*) as teams FROM team_members WHERE user_id = $1', [req.user.id]);

    const result = {
      total_tasks: parseInt(statsQ.rows[0].total_tasks || 0),
      completed: parseInt(statsQ.rows[0].completed || 0),
      in_progress: parseInt(statsQ.rows[0].in_progress || 0),
      pending: parseInt(statsQ.rows[0].pending || 0),
      overdue: parseInt(statsQ.rows[0].overdue || 0),
      teams: parseInt(teamsQ.rows[0].teams || 0)
    };
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── User Profile ───────────────────────────────────────────────────
app.get('/api/profile', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [req.user.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/profile', requireAuth, async (req, res) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;
    let updatePass = false;
    let newHash = null;

    if (currentPassword && newPassword) {
      const user = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
      const valid = await bcrypt.compare(currentPassword, user.rows[0].password);
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect.' });
      newHash = await bcrypt.hash(newPassword, 10);
      updatePass = true;
    }

    const updateQ = `
      UPDATE users 
      SET name = COALESCE($1, name), 
          email = COALESCE($2, email)
          ${updatePass ? ', password = $3' : ''}
      WHERE id = ${updatePass ? '$4' : '$3'} RETURNING id, name, email
    `;
    const params = updatePass ? [name, email, newHash, req.user.id] : [name, email, req.user.id];
    
    const { rows } = await pool.query(updateQ, params);
    res.json({ message: 'Profile updated.', user: rows[0] });
  } catch (err) {
    if (err.constraint === 'users_email_key') return res.status(409).json({ message: 'Email already exists.' });
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Health ─────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'UP', mode: 'postgres' });
});

// ─── Start ──────────────────────────────────────────────────────────
// Export app for Vercel Serverless Functions
module.exports = app;

// Only start the HTTP server in local development (not on Vercel)
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`\n  ✨ TaskFlow Backend running on http://localhost:${PORT}`);
    console.log(`  📦 Connected to PostgreSQL (via pool)`);
  });
}
