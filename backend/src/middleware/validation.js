const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const messages = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({ message: messages });
    }
    next();
  };
};

const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  team: Joi.object({
    name: Joi.string().min(2).max(150).required(),
    description: Joi.string().allow('', null),
  }),

  task: Joi.object({
    title: Joi.string().min(2).max(200).required(),
    description: Joi.string().allow('', null),
    status: Joi.string().valid('Pending', 'In Progress', 'Completed').default('Pending'),
    priority: Joi.string().valid('Low', 'Medium', 'High').default('Medium'),
    team_id: Joi.number().integer().required(),
    assigned_to: Joi.number().integer().allow(null),
    due_date: Joi.date().iso().allow(null),
  }),
};

module.exports = { validateRequest, schemas };
