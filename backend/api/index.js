// Vercel Serverless Function entry point
// This imports the Express app and exports it for Vercel to handle as a serverless function
const app = require('../src/server');

module.exports = app;
