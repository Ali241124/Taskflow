const db = require('../db');

// Ensure user is authenticated via Passport session
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated() && req.user) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized. Please log in first.' });
};

// Check if user is a member of the specified team
const isTeamMember = async (req, res, next) => {
  const teamId = req.params.teamId || req.body.team_id || req.params.id;
  if (!teamId) {
    return res.status(400).json({ message: 'Missing team identifier.' });
  }

  try {
    const result = await db.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, req.user.id]
    );

    if (result.rows.length > 0) {
      return next();
    }
    return res.status(403).json({ message: 'Forbidden. You are not a member of this team.' });
  } catch (err) {
    return res.status(500).json({ message: 'Database verification failed.', error: err.message });
  }
};

// Check if user is the creator/owner of the specified team
const isTeamOwner = async (req, res, next) => {
  const teamId = req.params.teamId || req.body.team_id || req.params.id;
  if (!teamId) {
    return res.status(400).json({ message: 'Missing team identifier.' });
  }

  try {
    const result = await db.query(
      'SELECT created_by FROM teams WHERE id = $1',
      [teamId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    if (result.rows[0].created_by === req.user.id) {
      return next();
    }
    return res.status(403).json({ message: 'Forbidden. Only the team owner can perform this action.' });
  } catch (err) {
    return res.status(500).json({ message: 'Database verification failed.', error: err.message });
  }
};

module.exports = {
  isAuthenticated,
  isTeamMember,
  isTeamOwner
};
