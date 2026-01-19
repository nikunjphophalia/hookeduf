import { supabase } from '../lib/supabase';

export interface Profile {
  id: string;
  full_name: string | null;
  bio: string | null;
  age: number | null;
  location: string | null;
  interests: string[] | null;
  is_public: boolean;
  created_at: string;
}

export interface Photo {
  id: string;
  profile_id: string;
  url: string;
  created_at: string;
}

export interface Match {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  text: string;
  created_at: string;
}

export const getDiscoverableProfiles = async (userId: string): Promise<Profile[]> => {
  try {
    // First, get all profiles the user has already swiped on
    const { data: swipesData, error: swipesError } = await supabase
      .from('swipes')
      .select('target_id')
      .eq('swiper_id', userId);

    if (swipesError) {
      console.error('Error fetching swipes:', swipesError);
      // Continue even if swipes query fails - user might not have swiped yet
    }

    // Get list of already swiped profile IDs
    const swipedProfileIds = new Set(swipesData?.map(swipe => swipe.target_id) || []);
    // Add current user's ID to exclude list
    swipedProfileIds.add(userId);

    // Get all public profiles
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(50); // Get more profiles, then filter

    if (error) {
      console.error('Error fetching profiles:', error);
      throw error;
    }

    if (!data) {
      return [];
    }

    // Filter out already swiped profiles and current user
    const filteredData = data
      .filter(profile => 
        profile.id !== userId && !swipedProfileIds.has(profile.id)
      )
      .slice(0, 20); // Limit to 20 profiles

    return filteredData;
  } catch (error) {
    console.error('Error in getDiscoverableProfiles:', error);
    throw error;
  }
};

export const recordSwipe = async (
  swiperId: string,
  targetId: string,
  liked: boolean
) => {
  const { data, error } = await supabase
    .from('swipes')
    .insert({
      swiper_id: swiperId,
      target_id: targetId,
      liked,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const checkForMatch = async (
  swiperId: string,
  targetId: string
): Promise<boolean> => {
  const { data, error } = await supabase
    .from('swipes')
    .select('id')
    .eq('swiper_id', targetId)
    .eq('target_id', swiperId)
    .eq('liked', true)
    .maybeSingle();

  if (error) throw error;
  return !!data;
};

export const createMatch = async (userA: string, userB: string) => {
  // Ensure user_a is always the smaller UUID to avoid duplicates
  const [userAId, userBId] = userA < userB ? [userA, userB] : [userB, userA];

  const { data, error } = await supabase
    .from('matches')
    .insert({
      user_a: userAId,
      user_b: userBId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getMatches = async (userId: string): Promise<Match[]> => {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .or(`user_a.eq.${userId},user_b.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const getProfilePhotos = async (profileId: string): Promise<Photo[]> => {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('profile_id', profileId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const getMatchProfile = async (matchId: string, currentUserId: string): Promise<Profile | null> => {
  const { data: match, error: matchError } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchId)
    .single();

  if (matchError) throw matchError;
  if (!match) return null;

  const otherUserId = match.user_a === currentUserId ? match.user_b : match.user_a;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', otherUserId)
    .single();

  if (profileError) throw profileError;
  return profile;
};

export const getMessages = async (matchId: string): Promise<Message[]> => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const sendMessage = async (
  matchId: string,
  senderId: string,
  text: string
) => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      text,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};







