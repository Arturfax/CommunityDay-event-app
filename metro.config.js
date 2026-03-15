const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Force Metro to transform in-process on environments where spawning workers fails.
config.maxWorkers = 1;
config.stickyWorkers = false;

module.exports = config;
