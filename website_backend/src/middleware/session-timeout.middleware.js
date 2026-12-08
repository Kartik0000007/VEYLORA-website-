// Session Idle Timeout Middleware
// Automatically logs out users after a period of inactivity

module.exports = function sessionTimeoutMiddleware(timeoutMinutes) {
  return async (req, res, next) => {
    try {
      // Session timeout requires express-session; if not configured, skip silently
      if (!req.session) {
        return next();
      }

      // Check if there's been recent activity
      const lastActivity = req.session.lastActivity;
      const currentTime = Date.now();

      if (lastActivity) {
        const minutesSinceActivity = (currentTime - lastActivity) / 60000;

        if (minutesSinceActivity >= timeoutMinutes) {
          // Session timed out - clear authentication
          req.session.destroy();
          return res.status(200).json({
            success: true,
            message: 'Session expired due to inactivity. Please log in again.',
            shouldRedirect: true,
          });
        }
      }

      // Update last activity timestamp
      req.session.lastActivity = Date.now();
      next();
    } catch (error) {
      console.error('Session timeout middleware error:', error.message);
      next();
    }
  };
}