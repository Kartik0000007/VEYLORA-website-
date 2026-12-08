/**
 * Wrap every async controller method so rejected promises are forwarded to
 * Express's error handler. Express 4 does not catch async errors itself, so an
 * unhandled database error (for example a missing table) would otherwise crash
 * the whole process.
 */

const asyncHandler = require('express-async-handler');

function wrapController(controller) {
  for (const key of Object.keys(controller)) {
    if (key === 'validations') continue;
    if (typeof controller[key] === 'function') {
      controller[key] = asyncHandler(controller[key]);
    }
  }
  return controller;
}

module.exports = wrapController;
