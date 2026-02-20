const crypto = require('node:crypto');

// Vite 7 calls crypto.hash(), available in newer Node versions.
// Keep local dev resilient when shell accidentally uses Node 18.
if (typeof crypto.hash !== 'function') {
  crypto.hash = (algorithm, data, outputEncoding) => {
    const hash = crypto.createHash(algorithm).update(data).digest();
    return outputEncoding ? hash.toString(outputEncoding) : hash;
  };
}
