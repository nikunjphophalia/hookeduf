import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { signUpWithEmail, signInWithEmail, signInWithGoogle } from '../lib/auth';
import { Button } from '../components/Button';

export default function AuthScreen() {
  const navigation = useNavigation();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      if (isSignUp) {
        const result = await signUpWithEmail(email, password);
        
        // Check if email confirmation is required
        if (result.user && !result.session) {
          // Email confirmation required - provide clear instructions
          Alert.alert(
            'IMPORTANT: Email Confirmation Required', 
            'Your account was created but email confirmation is enabled in Supabase.\n\nTO FIX:\n1. Go to Supabase Dashboard\n2. Authentication → Settings\n3. Find "Confirm email" and toggle it OFF\n4. Save and refresh this page\n\nOR check your email inbox for a confirmation link.\n\nFor now, you can still try to sign in after disabling email confirmation.',
            [
              {
                text: 'I will disable email confirmation',
                onPress: () => {
                  setIsSignUp(false);
                  // Keep email for sign in
                }
              }
            ]
          );
        } else if (result.session) {
          // Email confirmation not required, user is already signed in
          Alert.alert('Success!', 'Account created! Welcome!');
        } else {
          Alert.alert('Success', 'Account created! You can now sign in.');
          setIsSignUp(false);
        }
      } else {
        await signInWithEmail(email, password);
        // Navigation handled by auth state change in App.tsx
      }
    } catch (error: any) {
      // Show more helpful error messages
      let errorMessage = error.message || 'Authentication failed';
      
      // Handle rate limiting
      if (error.status === 429 || errorMessage.includes('too many')) {
        errorMessage = 'Too many requests. Please wait a few minutes before trying again.';
      }
      
      // Log error for debugging
      console.error('Auth error:', error);
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      // OAuth will redirect, navigation handled by auth state change
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Google authentication failed');
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Hookeduf</Text>
          <Text style={styles.subtitle}>
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!loading}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={isSignUp ? 'password-new' : 'password'}
              editable={!loading}
            />

            <Button
              title={isSignUp ? 'Sign Up' : 'Sign In'}
              onPress={handleEmailAuth}
              loading={loading}
              style={styles.button}
            />

            {/* Temporarily disabled Google OAuth - use email/password instead */}
            {/* <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <Button
              title="Continue with Google"
              onPress={handleGoogleAuth}
              loading={loading}
              variant="outline"
              style={styles.button}
            /> */}

            <View style={styles.switchContainer}>
              <Text style={styles.switchText}>
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              </Text>
              <Text
                style={styles.switchLink}
                onPress={() => {
                  setIsSignUp(!isSignUp);
                  setEmail('');
                  setPassword('');
                }}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#007AFF',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 32,
    color: '#666',
  },
  form: {
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#F9F9F9',
  },
  button: {
    marginBottom: 16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#999',
    fontSize: 14,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  switchText: {
    color: '#666',
    fontSize: 14,
  },
  switchLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});






