const jwt = require('jsonwebtoken');
const { promisify } = require('util');

// Generate JWT token
const signToken = (id, schoolId, type = 'student') => {
  return jwt.sign(
    { 
      id, 
      schoolId, 
      type,
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE
    }
  );
};

// Create and send token response
const createSendToken = (user, statusCode, res, schoolId) => {
  const token = signToken(user._id, schoolId, 'student');
  
  const cookieOptions = {
    expires: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  };

  res.cookie('jwt', token, cookieOptions);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        class: user.class,
        section: user.section,
        schoolId: user.schoolId
      }
    }
  });
};

// Verify JWT token
const verifyToken = async (token) => {
  return await promisify(jwt.verify)(token, process.env.JWT_SECRET);
};

// Extract token from request
const extractToken = (req) => {
  let token;
  
  // Check authorization header first (primary method for API calls)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  // Check cookies if available (fallback for browser requests)
  else if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  
  return token;
};

module.exports = {
  signToken,
  createSendToken,
  verifyToken,
  extractToken
};