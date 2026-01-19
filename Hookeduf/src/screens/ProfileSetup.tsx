import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';

export default function ProfileSetupScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [interests, setInterests] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    checkProfileComplete();
  }, [user]);

  const checkProfileComplete = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data && data.full_name && data.bio) {
        setProfileComplete(true);
      }
    } catch (error) {
      console.error('Error checking profile:', error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your photos to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newPhotos = result.assets.map((asset) => asset.uri);
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const uploadPhoto = async (uri: string, userId: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const fileName = `${userId}/${Date.now()}.jpg`;

    const { data, error } = await supabase.storage
      .from('profile-photos')
      .upload(fileName, blob, {
        contentType: 'image/jpeg',
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('profile-photos')
      .getPublicUrl(data.path);

    return publicUrl;
  };

  const saveProfile = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to save your profile');
      return;
    }

    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!bio.trim()) {
      Alert.alert('Error', 'Please enter a bio');
      return;
    }

    try {
      setLoading(true);
      console.log('Saving profile for user:', user.id);

      // Save profile
      const interestsArray = interests
        .split(',')
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      const profileData = {
        id: user.id,
        full_name: fullName.trim(),
        bio: bio.trim(),
        age: age ? parseInt(age, 10) : null,
        location: location.trim() || null,
        interests: interestsArray.length > 0 ? interestsArray : null,
        is_public: true,
      };

      console.log('Profile data:', profileData);

      const { data: profileResult, error: profileError } = await supabase
        .from('profiles')
        .upsert(profileData, {
          onConflict: 'id',
        })
        .select()
        .single();

      if (profileError) {
        console.error('Profile save error:', profileError);
        throw profileError;
      }

      console.log('Profile saved successfully:', profileResult);

      // Upload photos
      if (photos.length > 0) {
        console.log('Uploading photos...');
        try {
          const uploadPromises = photos.map((uri) => uploadPhoto(uri, user.id));
          const photoUrls = await Promise.all(uploadPromises);

          const photoRecords = photoUrls.map((url) => ({
            profile_id: user.id,
            url,
          }));

          const { error: photosError } = await supabase
            .from('photos')
            .insert(photoRecords);

          if (photosError) {
            console.error('Photo upload error:', photosError);
            // Don't throw - profile is saved, photos are optional
            Alert.alert('Warning', 'Profile saved but some photos failed to upload');
          } else {
            console.log('Photos uploaded successfully');
          }
        } catch (photoError: any) {
          console.error('Photo upload error:', photoError);
          // Don't throw - profile is saved
          Alert.alert('Warning', 'Profile saved but photos failed to upload: ' + (photoError.message || 'Unknown error'));
        }
      }

      Alert.alert('Success', 'Profile saved successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Force navigation to Discover screen
            setProfileComplete(true);
            // Use replace to ensure navigation works
            navigation.navigate('Discover' as never);
          }
        }
      ]);
    } catch (error: any) {
      console.error('Save profile error:', error);
      let errorMessage = 'Failed to save profile';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.code) {
        errorMessage = `Error ${error.code}: ${error.message || 'Unknown error'}`;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (profileComplete) {
    return (
      <View style={styles.container}>
        <Text style={styles.completeText}>Profile already complete!</Text>
        <Button
          title="Go to Discover"
          onPress={() => navigation.navigate('Discover' as never)}
          style={styles.button}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Complete Your Profile</Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name *"
          value={fullName}
          onChangeText={setFullName}
          editable={!loading}
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Bio *"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Age"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Location"
          value={location}
          onChangeText={setLocation}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="Interests (comma separated)"
          value={interests}
          onChangeText={setInterests}
          editable={!loading}
        />

        <View style={styles.photosSection}>
          <Text style={styles.sectionTitle}>Photos</Text>
          <Button
            title="Add Photos"
            onPress={pickImage}
            variant="outline"
            style={styles.addPhotoButton}
            disabled={loading}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosList}>
            {photos.map((uri, index) => (
              <View key={index} style={styles.photoContainer}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  onPress={() => removePhoto(index)}
                >
                  <Text style={styles.removePhotoText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        <Button
          title="Save Profile"
          onPress={saveProfile}
          loading={loading}
          style={styles.saveButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#000',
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  photosSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#000',
  },
  addPhotoButton: {
    marginBottom: 12,
  },
  photosList: {
    flexDirection: 'row',
  },
  photoContainer: {
    marginRight: 12,
    position: 'relative',
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removePhoto: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    marginTop: 8,
  },
  completeText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  button: {
    marginHorizontal: 24,
  },
});







