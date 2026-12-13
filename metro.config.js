const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
if (process.env.SITE_WEB_EXPORT === '1') {
  config.transformer.minifierConfig.compress.passes = 2;
}

module.exports = withNativeWind(config, {
  input: './src/global.css',
});
