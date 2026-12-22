const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
// Share shader source and geographic geometry with the web app.
config.watchFolders = [path.resolve(__dirname, "../../shared")];
module.exports = config;
