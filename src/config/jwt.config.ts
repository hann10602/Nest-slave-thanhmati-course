export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'super-secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
};
