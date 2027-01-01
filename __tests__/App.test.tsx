import React from 'react';
import { render } from '@testing-library/react-native';
import { BrandLogo, TrustCard } from '../src/components';

test('renders TechGuild brand logo and trust card rank progression', async () => {
  const { getByText } = await render(
    <>
      <BrandLogo />
      <TrustCard points={120} verified />
    </>,
  );
  expect(getByText('120 TP')).toBeTruthy();
  expect(getByText('Rank E')).toBeTruthy();
  expect(getByText('Verified')).toBeTruthy();
});
