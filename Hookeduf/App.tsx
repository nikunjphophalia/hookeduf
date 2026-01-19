import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { onAuthStateChange, getCurrentUser, AuthUser } from './src/lib/auth';
import { supabase } from './src/lib/supabase';
import AuthScreen from './src/screens/Auth';
import ProfileSetupScreen from './src/screens/ProfileSetup';
import DiscoverScreen from './src/screens/Discover';
import MatchesScreen from './src/screens/Matches';
import ChatScreen from './src/screens/Chat';
import SettingsScreen from './src/screens/Settings';

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    // Get initial user
    getCurrentUser().then(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await checkProfileComplete(currentUser.id);
      } else {
        setCheckingProfile(false);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        await checkProfileComplete(authUser.id);
      } else {
        setProfileComplete(false);
        setCheckingProfile(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkProfileComplete = async (userId: string) => {
    try {
      setCheckingProfile(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, bio')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setProfileComplete(!!(data && data.full_name && data.bio));
    } catch (error) {
      console.error('Error checking profile:', error);
      setProfileComplete(false);
    } finally {
      setCheckingProfile(false);
    }
  };

  if (loading || checkingProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : !profileComplete ? (
          <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        ) : (
          <>
            <Stack.Screen name="Discover" component={DiscoverScreen} />
            <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
            <Stack.Screen name="Matches" component={MatchesScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
