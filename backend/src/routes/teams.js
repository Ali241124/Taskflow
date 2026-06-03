const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated, isTeamMember, isTeamOwner } = require('../middleware/auth');
const Joi = require('joi');

const teamSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),
  description: Joi.string().allow('').max(1000)
});

// GET /teams - Get all teams current user is a member of
router.get('/', isAuthenticated, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.id, t.name, t.description, t.created_by, t.created_at,
              (SELECT COUNT(*)::int FROM team_members WHERE team_id = t.id) as member_count
       FROM teams t
       INNER JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );
    return res.status(200).json(result.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch teams.', error: err.message });
  }
});

// POST /teams - Create new team (creator is automatically added as a member)
router.post('/', isAuthenticated, async (req, res) => {
  const { error, value } = teamSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { name, description } = value;

  try {
    // Start transaction
    await db.query('BEGIN');

    // Create team
    const teamResult = await db.query(
      'INSERT INTO teams (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
      [name, description || null, req.user.id]
    );
    const newTeam = teamResult.rows[0];

    // Add owner as first team member
    await db.query(
      'INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)',
      [newTeam.id, req.user.id]
    );

    await db.query('COMMIT');
    return res.status(201).json(newTeam);
  } catch (err) {
    await db.query('ROLLBACK');
    return res.status(500).json({ message: 'Failed to create team.', error: err.message });
  }
});

// GET /teams/:id - Get detailed team info (must be team member)
router.get('/:id', isAuthenticated, isTeamMember, async (req, res) => {
  try {
    const teamResult = await db.query('SELECT * FROM teams WHERE id = $1', [req.params.id]);
    if (teamResult.rows.length === 0) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    const team = teamResult.rows[0];

    // Fetch members
    const membersResult = await db.query(
      `SELECT u.id, u.name, u.email
       FROM users u
       INNER JOIN team_members tm ON u.id = tm.user_id
       WHERE tm.team_id = $1
       ORDER BY u.name ASC`,
      [req.params.id]
    );

    team.members = membersResult.rows;
    return res.status(200).json(team);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch team details.', error: err.message });
  }
});

// PUT /teams/:id - Update team details (must be team owner)
router.put('/:id', isAuthenticated, isTeamOwner, async (req, res) => {
  const { error, value } = teamSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { name, description } = value;

  try {
    const result = await db.query(
      'UPDATE teams SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description || null, req.params.id]
    );
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update team details.', error: err.message });
  }
});

// DELETE /teams/:id - Delete team (must be team owner)
router.delete('/:id', isAuthenticated, isTeamOwner, async (req, res) => {
  try {
    await db.query('DELETE FROM teams WHERE id = $1', [req.params.id]);
    return res.status(200).json({ message: 'Team deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete team.', error: err.message });
  }
});

// POST /teams/:id/members - Add member to team by email (must be team owner)
router.post('/:id/members', isAuthenticated, isTeamOwner, async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email address is required.' });
  }

  try {
    // Check if user exists
    const userResult = await db.query('SELECT id, name FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found. Invite them to register first.' });
    }

    const inviteeId = userResult.rows[0].id;

    // Check if already member
    const memberCheck = await db.query(
      'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
      [req.params.id, inviteeId]
    );
    if (memberCheck.rows.length > 0) {
      return res.status(409).json({ message: 'User is already a member of this team.' });
    }

    // Add user as member
    await db.query(
      'INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)',
      [req.params.id, inviteeId]
    );

    return res.status(200).json({ message: `Successfully added ${userResult.rows[0].name} to team.` });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add member.', error: err.message });
  }
});

// DELETE /teams/:id/members/:userId - Remove member from team (must be team owner)
router.delete('/:id/members/:userId', isAuthenticated, isTeamOwner, async (req, res) => {
  const { userId } = req.params;
  const teamId = req.params.id;

  try {
    // Check team owner cannot remove themselves
    const teamResult = await db.query('SELECT created_by FROM teams WHERE id = $1', [teamId]);
    if (teamResult.rows.length > 0 && teamResult.rows[0].created_by === parseInt(userId)) {
      return res.status(400).json({ message: 'Cannot remove the creator/owner from the team.' });
    }

    // Delete membership
    await db.query(
      'DELETE FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, userId]
    );

    return res.status(200).json({ message: 'Member removed from team successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to remove member.', error: err.message });
  }
});

module.exports = router;
