jest.mock('@expo/vector-icons', () => {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const React = require('react');
  const { Text } = require('react-native');
  /* eslint-enable @typescript-eslint/no-require-imports */

  return {
    Ionicons: ({ name }: { name: string }) => React.createElement(Text, null, name),
  };
});
