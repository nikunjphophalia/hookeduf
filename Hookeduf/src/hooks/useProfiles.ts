import { useEffect, useState } from 'react';
import { getDiscoverableProfiles, Profile } from '../utils/queries';

export const useProfiles = (userId: string | null) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchProfiles = async () => {
      try {
        setLoading(true);
        const data = await getDiscoverableProfiles(userId);
        setProfiles(data);
        setError(null);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [userId]);

  const refresh = async () => {
    if (!userId) return;
    try {
      const data = await getDiscoverableProfiles(userId);
      setProfiles(data);
    } catch (err) {
      setError(err as Error);
    }
  };

  return { profiles, loading, error, refresh };
};









