import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { useProfiles } from '../hooks/useProfiles';
import { getProfilePhotos, recordSwipe, checkForMatch, createMatch, Profile, Photo } from '../utils/queries';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';

export default function DiscoverScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { profiles, loading, refresh } = useProfiles(user?.id || null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profilePhotos, setProfilePhotos] = useState<Record<string, Photo[]>>({});
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  useEffect(() => {
    if (profiles.length > 0 && user) {
      loadPhotosForProfiles(profiles);
    }
  }, [profiles, user]);

  const loadPhotosForProfiles = async (profilesToLoad: Profile[]) => {
    if (!user) return;
    setLoadingPhotos(true);
    try {
      const photosMap: Record<string, Photo[]> = {};
      for (const profile of profilesToLoad) {
        const photos = await getProfilePhotos(profile.id);
        photosMap[profile.id] = photos;
      }
      setProfilePhotos(photosMap);
    } catch (error) {
      console.error('Error loading photos:', error);
    } finally {
      setLoadingPhotos(false);
    }
  };

  const handleLike = async () => {
    if (!user || currentIndex >= profiles.length) return;

    const currentProfile = profiles[currentIndex];
    try {
      await recordSwipe(user.id, currentProfile.id, true);
      
      // Check for match
      const isMatch = await checkForMatch(user.id, currentProfile.id);
      if (isMatch) {
        await createMatch(user.id, currentProfile.id);
        Alert.alert('🎉 It\'s a Match!', `You and ${currentProfile.full_name || 'this person'} liked each other!`);
      }

      // Move to next profile
      moveToNext();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to record swipe');
    }
  };

  const handlePass = async () => {
    if (!user || currentIndex >= profiles.length) return;

    const currentProfile = profiles[currentIndex];
    try {
      await recordSwipe(user.id, currentProfile.id, false);
      moveToNext();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to record swipe');
    }
  };

  const moveToNext = () => {
    if (currentIndex < profiles.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // No more profiles, refresh
      Alert.alert('No more profiles', 'Refresh to see more?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Refresh', onPress: () => {
          setCurrentIndex(0);
          refresh();
        }},
      ]);
    }
  };

  if (loading || loadingPhotos) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading profiles...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (profiles.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Matches' as never)}>
            <Text style={styles.headerLink}>Matches</Text>
          </TouchableOpacity>
        </View>
        <ScrollView 
          contentContainerStyle={styles.emptyScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emptyContainer}>
            {/* Main Welcome Message */}
            <Text style={styles.welcomeTitle}>
              You're all set.
            </Text>
            <Text style={styles.welcomeTitle}>
              Your profile is live and ready to be seen.
            </Text>
            
            <Text style={styles.welcomeSubtext}>
              Take your time. Browse thoughtfully. The right conversations start naturally.
            </Text>

            {/* Guidance Copy */}
            <View style={styles.guidanceSection}>
              <Text style={styles.guidanceText}>
                We show you people based on your preferences, location, and interests — so every profile you see is there for a reason.
              </Text>
            </View>

            {/* How It Works */}
            <View style={styles.howItWorksSection}>
              <Text style={styles.sectionTitle}>How It Works</Text>
              <Text style={styles.howItWorksText}>
                Like what you see? Send a like.{'\n'}
                Want to stand out? Leave a comment.{'\n'}
                Mutual interest unlocks the chat.
              </Text>
            </View>

            {/* Emotional Reassurance */}
            <View style={styles.reassuranceSection}>
              <Text style={styles.reassuranceText}>
                No pressure. No rush.{'\n'}
                You're in control of who you connect with.
              </Text>
            </View>

            {/* First-Time Swipe Prompt */}
            <View style={styles.promptSection}>
              <Text style={styles.promptText}>
                Your first match could be one thoughtful like away.
              </Text>
            </View>

            {/* Primary CTA */}
            <Button
              title="Start Discovering"
              onPress={refresh}
              style={styles.primaryButton}
            />

            {/* Secondary CTAs */}
            <View style={styles.secondaryButtonsContainer}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => navigation.navigate('ProfileSetup' as never)}
              >
                <Text style={styles.secondaryButtonText}>View My Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => navigation.navigate('ProfileSetup' as never)}
              >
                <Text style={styles.secondaryButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>

            {/* Safety & Comfort Copy */}
            <View style={styles.safetySection}>
              <Text style={styles.safetyText}>
                Profiles are reviewed. Conversations are private. Respect comes first.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (currentIndex >= profiles.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>You've seen everyone!</Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
              setCurrentIndex(0);
              refresh();
            }}
          >
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentProfile = profiles[currentIndex];
  const photos = profilePhotos[currentProfile.id] || [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Matches' as never)}>
          <Text style={styles.headerLink}>Matches</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cardContainer}>
        <Card
          profile={currentProfile}
          photos={photos}
          onLike={handleLike}
          onPass={handlePass}
        />
      </View>

      <View style={styles.counter}>
        <Text style={styles.counterText}>
          {currentIndex + 1} / {profiles.length}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerLink: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyScrollContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    padding: 24,
    paddingTop: 32,
    paddingBottom: 48,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 40,
  },
  welcomeSubtext: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 32,
    lineHeight: 26,
    paddingHorizontal: 16,
  },
  guidanceSection: {
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  guidanceText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  },
  howItWorksSection: {
    marginBottom: 32,
    paddingHorizontal: 16,
    width: '100%',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'center',
  },
  howItWorksText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  },
  reassuranceSection: {
    marginBottom: 32,
    paddingHorizontal: 16,
    backgroundColor: '#F0F8FF',
    padding: 20,
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
  },
  reassuranceText: {
    fontSize: 17,
    color: '#007AFF',
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },
  promptSection: {
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  promptText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  primaryButton: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 16,
  },
  secondaryButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
    width: '100%',
    maxWidth: 300,
    justifyContent: 'space-between',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  safetySection: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    width: '100%',
    maxWidth: 400,
  },
  safetyText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  counter: {
    padding: 16,
    alignItems: 'center',
  },
  counterText: {
    fontSize: 14,
    color: '#666',
  },
});








