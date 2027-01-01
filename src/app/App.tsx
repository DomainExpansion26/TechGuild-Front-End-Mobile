import React from 'react';
import { AppProviders } from './AppProviders';
import { RootNavigator } from './RootNavigator';

export function App(): React.JSX.Element {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

export default App;
