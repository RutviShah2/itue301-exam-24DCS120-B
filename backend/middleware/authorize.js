// authorize('agent', 'admin') -> 403 unless req.user.role is in the list
module.exports = function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied: requires role ${roles.join(' or ')}`,
      });
    }
    next();
  };
};
