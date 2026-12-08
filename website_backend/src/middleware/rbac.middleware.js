// RBAC Middleware for admin authorization
module.exports = function rbacMiddleware(allowedRoles) {
  return async (req, res, next) => {
    const userRole = req.user?.role || req.session?.role;
    if (!userRole) {
      return res.status(401).json({ error: 'Unauthorized: No role found' });
    }
    const hasPermission = allowedRoles.includes(userRole);
    if (!hasPermission) {
      return res.status(403).json({ 
        error: 'Forbidden: Insufficient permissions. Required roles: ' + allowedRoles.join(', ') 
      });
    }
    next();
  };
}