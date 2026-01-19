import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { Profile, Photo } from '../utils/queries';
import { Avatar } from './Avatar';

interface CardProps {
  profile: Profile;
  photos: Photo[];
  onLike: () => void;
  onPass: () => void;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 32;

export const Card: React.FC<CardProps> = ({ profile, photos, onLike, onPass }) => {
  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        pagingEnabled 
        showsHorizontalScrollIndicator={false}
        style={styles.imageContainer}
      >
        {photos.length > 0 ? (
          photos.map((photo) => (
            <Image
              key={photo.id}
              source={{ uri: photo.url }}
              style={styles.image}
              resizeMode="cover"
            />
          ))
        ) : (
          <View style={[styles.image, styles.placeholderImage]} />
        )}
      </ScrollView>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>
            {profile.full_name || 'Anonymous'}
            {profile.age && `, ${profile.age}`}
          </Text>
          {profile.location && (
            <Text style={styles.location}>{profile.location}</Text>
          )}
        </View>

        {profile.bio && (
          <Text style={styles.bio} numberOfLines={3}>
            {profile.bio}
          </Text>
        )}

        {profile.interests && profile.interests.length > 0 && (
          <View style={styles.interests}>
            {profile.interests.slice(0, 3).map((interest, index) => (
              <View key={index} style={styles.interestTag}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.passButton]} 
          onPress={onPass}
          activeOpacity={0.7}
        >
          <Text style={styles.passText}>✕</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.likeButton]} 
          onPress={onLike}
          activeOpacity={0.7}
        >
          <Text style={styles.likeText}>♥</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    // Shadow styles - compatible with both native and web
    ...(Platform.OS === 'web' ? {
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.25)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    }),
  },
  imageContainer: {
    width: CARD_WIDTH,
    height: 400,
  },
  image: {
    width: CARD_WIDTH,
    height: 400,
  },
  placeholderImage: {
    backgroundColor: '#E5E5E5',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  bio: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
    lineHeight: 22,
  },
  interests: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestText: {
    fontSize: 14,
    color: '#007AFF',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passButton: {
    backgroundColor: '#FF3B30',
  },
  likeButton: {
    backgroundColor: '#34C759',
  },
  passText: {
    fontSize: 32,
    color: '#fff',
  },
  likeText: {
    fontSize: 32,
    color: '#fff',
  },
});







