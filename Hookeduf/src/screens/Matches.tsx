import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { getMatches, getMatchProfile, getProfilePhotos, Match } from '../utils/queries';
import { Avatar } from '../components/Avatar';

export default function MatchesScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchProfiles, setMatchProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMatches();
    }
  }, [user]);

  const loadMatches = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const matchesData = await getMatches(user.id);
      setMatches(matchesData);

      // Load profiles for each match
      const profilesMap: Record<string, any> = {};
      for (const match of matchesData) {
        const profile = await getMatchProfile(match.id, user.id);
        if (profile) {
          profilesMap[match.id] = profile;
        }
      }
      setMatchProfiles(profilesMap);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchPress = (match: Match) => {
    navigation.navigate('Chat' as never, { matchId: match.id } as never);
  };

  const renderMatch = ({ item: match }: { item: Match }) => {
    const profile = matchProfiles[match.id];
    if (!profile) {
      return (
        <View style={styles.matchItem}>
          <ActivityIndicator size="small" />
        </View>
      );
    }

    return (
      <TouchableOpacity
        style={styles.matchItem}
        onPress={() => handleMatchPress(match)}
        activeOpacity={0.7}
      >
        <Avatar
          uri={null} // Could load first photo here
          size={60}
        />
        <View style={styles.matchInfo}>
          <Text style={styles.matchName}>
            {profile.full_name || 'Anonymous'}
          </Text>
          <Text style={styles.matchMeta}>
            Matched {new Date(match.created_at).toLocaleDateString()}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
      </View>

      {matches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No matches yet</Text>
          <Text style={styles.emptySubtext}>
            Start swiping to find your match!
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          renderItem={renderMatch}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  matchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    marginBottom: 12,
  },
  matchInfo: {
    flex: 1,
    marginLeft: 12,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  matchMeta: {
    fontSize: 14,
    color: '#666',
  },
  chevron: {
    fontSize: 24,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});









