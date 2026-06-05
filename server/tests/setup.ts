// Ensure environment variables are present for all tests
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-that-is-long-enough-32';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-that-is-long-enough-32';
process.env.MONGODB_URI = 'mongodb://localhost:27017/cf-insight-test';
process.env.GEMINI_API_KEY = 'test-key';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.CF_API_BASE = 'https://codeforces.com/api';
process.env.CACHE_TTL_SECONDS = '3600';
process.env.WEAK_TAG_MIN_SOLVED = '5';
process.env.WEAK_TAG_MAX_AC_RATE = '0.4';
