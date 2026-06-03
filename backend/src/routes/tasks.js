const express = require('express');
const router = express.Router();
const db = require('../db');
const { isAuthenticated } = require('../middleware/auth');
const Joi = require('joi');

const taskSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  description: Joi.string().allow('').max(2000),
  status: Joi.string().valid('Pending', 'In Progress', 'Completed').required(),
  assigned_to: Joi.number().integer().allow(null),
  team_id: Joi.number().integer().required(),
  due_date: Joi.string().isoDate().allow(null)
});

// GET /tasks - List tasks with optional filters
router.get('/', isAuthenticated, async (req, res) => {
  const { team, assignee, search } = req.query;

  try {
    let queryText = `
      SELECT DISTINCT t.id, t.title, t.description, t.status, t.assigned_to, t.team_id, t.due_date, t.created_at,
             teams.name as team_name, u.name as assignee_name
      FROM tasks t
      INNER JOIN teams ON t.team_id = teams.id
      INNER JOIN team_members tm ON teams.id = tm.team_id
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE tm.user_id = $1
    `;
    const params = [req.user.id];

    if (team) {
      params.push(parseInt(team));
      queryText += ` AND t.team_id = $${params.length}`;
    }

    if (assignee) {
      params.push(parseInt(assignee));
      queryText += ` AND t.assigned_to = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      queryText += ` AND (t.title ILIKE $${params.length} OR t.description ILIKE $${params.length})`;
    }

    queryText += ` ORDER BY t.due_date ASC NULLS LAST, t.created_at DESC`;

    const result = await db.query(queryText, params);
    return res.status(200).json(result.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch tasks.', error: err.message });
  }
});

// POST /tasks - Create a task (must be member of target team)
router.post('/', isAuthenticated, async (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { title, description, status, assigned_to, team_id, due_date } = value;

  try {
    // Verify user is a member of the target team
    const memberCheck = await db.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [team_id, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden. You are not a member of the selected team.' });
    }

    const result = await db.query(
      `INSERT INTO tasks (title, description, status, assigned_to, team_id, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description || null, status, assigned_to, team_id, due_date || null]
    );

    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create task.', error: err.message });
  }
});

// PUT /tasks/:id - Update task details (must be team member)
router.put('/:id', isAuthenticated, async (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const { title, description, status, assigned_to, team_id, due_date } = value;

  try {
    // Fetch task and check existing team membership
    const taskResult = await db.query('SELECT team_id FROM tasks WHERE id = $1', [req.params.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const currentTeamId = taskResult.rows[0].team_id;

    // Verify membership of the current task team
    const memberCheck = await db.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [currentTeamId, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden. You are not authorized to edit this task.' });
    }

    // Update task fields
    const updateResult = await db.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3, assigned_to = $4, due_date = $5
       WHERE id = $6 RETURNING *`,
      [title, description || null, status, assigned_to, due_date || null, req.params.id]
    );

    return res.status(200).json(updateResult.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update task.', error: err.message });
  }
});

// DELETE /tasks/:id - Delete a task (must be member of task team)
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    // Fetch task and its team
    const taskResult = await db.query('SELECT team_id FROM tasks WHERE id = $1', [req.params.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const currentTeamId = taskResult.rows[0].team_id;

    // Verify membership of the task team
    const memberCheck = await db.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [currentTeamId, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Forbidden. You are not authorized to delete this task.' });
    }

    await db.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete task.', error: err.message });
  }
});

module.exports = router;
