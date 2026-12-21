// Local Vite origins are allowed only when starting the development server.
process.env.NODE_ENV = 'development';
await import('./server.js');
