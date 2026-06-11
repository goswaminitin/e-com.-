/* =============================================
   NovaMart — Admin Authorization Middleware
   
   Checks if authenticated user has admin role.
   Must be used after the protect middleware.
   ============================================= */

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied — admin privileges required',
    });
  }
};

module.exports = admin;
