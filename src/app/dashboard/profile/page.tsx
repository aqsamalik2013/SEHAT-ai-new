
"use client";

import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import UserProfile, { type UserProfileData } from '@/components/dashboard/UserProfile';
import { Skeleton } from '@/components/ui/skeleton';
import HealthStats from '@/components/dashboard/HealthStats';
import HealthTip from '@/components/dashboard/HealthTip';
import { useFirestore } from '@/firebase/provider';

export default function ProfilePage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (user && firestore) {
      setLoading(true);
      try {
        const docRef = doc(firestore, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfileData);
        } else {
          setProfile({} as UserProfileData); // Default to empty profile to force edit mode
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    }
  }, [user, firestore]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileUpdate = (newProfile: UserProfileData) => {
    setProfile(newProfile);
  };

  const isProfileComplete = profile && profile.fullName && profile.age;
  
  if (loading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-1/4" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Skeleton className="h-[600px] w-full" />
                </div>
                <div className="space-y-8">
                    <Skeleton className="h-[350px] w-full" />
                    <Skeleton className="h-[200px] w-full" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div>
       <h1 className="text-3xl font-bold text-foreground mb-8">
          Manage Your Profile
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <UserProfile profile={profile || {} as UserProfileData} onProfileUpdate={handleProfileUpdate} />
          </div>
          <div className="space-y-8">
            {isProfileComplete && profile ? (
              <>
                <HealthStats profile={profile} />
                <HealthTip profile={profile} />
              </>
            ) : (
              <div className="text-center text-muted-foreground p-8 border rounded-lg bg-muted/50 h-full flex flex-col justify-center">
                <p>Complete your profile to view your personalized health stats and AI-powered tips.</p>
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
