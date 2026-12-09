import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { LoginScreen } from '@/features/auth/screens/login-screen';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-image', () => ({ Image: 'test-image' }));
jest.mock('@/ui/components', () => {
  const react = jest.requireActual('react');
  const control = (props: { children?: React.ReactNode }) => react.createElement('test-control', props, props.children);
  return { AppScreen: control, AppButton: control, BrandMark: control, FormField: control };
});

// Spec 035: found on the Android emulator, where «Siguiente» closed the
// keyboard and the password had to be touched.
it('moves from the user to the password with the next key of the keyboard', async () => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  let root!: ReactTestRenderer;
  await act(async () => { root = create(<LoginScreen onSubmit={jest.fn()} />); });
  const field = (label: string) => root.root.find((node) => node.props.label === label && Boolean(node.props.onChangeText));
  const focus = jest.fn();
  (field('Contraseña de acceso').props.ref as { current: unknown }).current = { focus };
  const user = field('Usuario de terminal');
  expect(user.props.returnKeyType).toBe('next');
  expect(user.props.submitBehavior).toBe('submit');
  await act(async () => { user.props.onSubmitEditing(); });
  expect(focus).toHaveBeenCalledTimes(1);
  await act(async () => root.unmount());
});
