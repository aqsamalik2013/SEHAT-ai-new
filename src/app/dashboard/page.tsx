
"use client";

import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import UserProfile, { type UserProfileData } from '@/components/dashboard/UserProfile';
import { Skeleton } from '@/components/ui/skeleton';
import HealthStats from '@/components/dashboard/HealthStats';
import HealthTip from '@/components/dashboard/HealthTip';

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (user) {
      setLoading(true);
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfileData);
        } else {
            console.log("No such document!");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);
  
  const handleProfileUpdate = (newProfile: UserProfileData) => {
    setProfile(newProfile);
  };

  return (
    <div className="container mx-auto max-w-7xl py-8 px-4">
      {loading ? (
        <Skeleton className="h-10 w-1/2 mb-8 rounded-lg" />
      ) : profile ? (
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Welcome Back, {profile.fullName.split(' ')[0]}!
        </h1>
      ) : (
         <h1 className="text-3xl font-bold text-foreground mb-8">
          Welcome Back!
        </h1>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {loading || !profile ? (
            <Skeleton className="h-[400px] rounded-lg" />
          ) : (
             <UserProfile profile={profile} onProfileUpdate={handleProfileUpdate} />
          )}
        </div>
        <div className="space-y-8">
            {loading || !profile ? (
                <>
                    <Skeleton className="h-[200px] rounded-lg" />
                    <Skeleton className="h-[200px] rounded-lg" />
                </>
            ) : (
                <>
                    <HealthStats profile={profile} />
                    <HealthTip profile={profile} />
                </>
            )}
        </div>
      </div>
    </div>
  );
}
