const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// The rules the laptop and the phone share (schemas, dates, phone numbers, names) live in ../lib.
// The packages they import are this app's own copies.
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../lib")];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];

module.exports = config;
