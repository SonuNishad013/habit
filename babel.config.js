module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@app': './src/app',
          '@features': './src/features',
          '@common': './src/common',
          '@navigation': './src/navigation',
          '@services': './src/services',
          '@state': './src/state',
          '@assets': './src/assets',
        },
      },
    ],
  ],
};
