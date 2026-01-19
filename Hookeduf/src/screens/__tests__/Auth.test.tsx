import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AuthScreen from '../Auth';
import * as auth from '../../lib/auth';

// Mock the auth functions
jest.mock('../../lib/auth', () => ({
  signUpWithEmail: jest.fn(),
  signInWithEmail: jest.fn(),
  signInWithGoogle: jest.fn(),
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('AuthScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getByText } = render(<AuthScreen />);
    expect(getByText('Hookeduf')).toBeTruthy();
  });

  it('switches between sign in and sign up', () => {
    const { getByText, queryByText } = render(<AuthScreen />);
    
    // Should show sign in by default
    expect(getByText('Welcome back')).toBeTruthy();
    
    // Click switch link
    fireEvent.press(getByText('Sign Up'));
    
    // Should now show sign up
    expect(getByText('Create your account')).toBeTruthy();
  });

  it('validates email and password on submit', async () => {
    const { getByText, getByPlaceholderText } = render(<AuthScreen />);
    
    const emailInput = getByPlaceholderText('Email');
    const passwordInput = getByPlaceholderText('Password');
    const submitButton = getByText('Sign In');

    // Try to submit without filling fields
    fireEvent.press(submitButton);
    
    // Should show error (you might need to adjust this based on your Alert implementation)
    await waitFor(() => {
      expect(auth.signInWithEmail).not.toHaveBeenCalled();
    });
  });

  it('calls signInWithEmail when form is submitted with valid data', async () => {
    (auth.signInWithEmail as jest.Mock).mockResolvedValue({});

    const { getByText, getByPlaceholderText } = render(<AuthScreen />);
    
    const emailInput = getByPlaceholderText('Email');
    const passwordInput = getByPlaceholderText('Password');
    const submitButton = getByText('Sign In');

    fireEvent.changeText(emailInput, 'test@example.com');
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(auth.signInWithEmail).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });
});









