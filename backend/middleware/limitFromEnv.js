// Reads a request limit from an environment variable. Anything but a positive
// whole number (missing, empty, text, zero, negative) falls back to the default.
function limitFromEnv(name, defaultMax) {
  const value = Number(process.env[name]);
  return Number.isSafeInteger(value) && value > 0 ? value : defaultMax;
}

module.exports = limitFromEnv;
