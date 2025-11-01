
"use client";

import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { type UserProfileData } from '@/components/dashboard/UserProfile';
import { Skeleton } from '@/components/ui/skeleton';
import HealthStats from '@/components/dashboard/HealthStats';
import HealthTip from '@/components/dashboard/HealthTip';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useFirestore } from '@/firebase/provider';

export default function DashboardPage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (user && firestore) {
      try {
        const docRef = doc(firestore, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfileData);
        } else {
            // Profile doesn't exist, set to an empty state
            setProfile({} as UserProfileData); 
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [user, firestore]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const isProfileComplete = profile && profile.fullName && profile.age;

  return (
    <div className="container mx-auto max-w-7xl py-8 px-4">
      {loading ? (
        <Skeleton className="h-10 w-1/2 mb-8 rounded-lg" />
      ) : isProfileComplete ? (
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Welcome Back, {profile.fullName.split(' ')[0]}!
        </h1>
      ) : (
         <h1 className="text-3xl font-bold text-foreground mb-8">
          Welcome to Sehat AI
        </h1>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
            <>
                <Skeleton className="h-[350px] rounded-lg md:col-span-1" />
                <Skeleton className="h-[200px] rounded-lg md:col-span-1" />
            </>
        ) : isProfileComplete ? (
            <>
                <div className="md:col-span-1">
                    <HealthStats profile={profile} />
                </div>
                <div className="md:col-span-1">
                    <HealthTip profile={profile} />
                </div>
            </>
        ) : (
            <div className="md:col-span-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Complete Your Profile</CardTitle>
                        <CardDescription>
                            To get personalized health stats and AI-powered tips, please complete your health profile.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard/profile">
                                Go to Profile
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )}
      </div>
    </div>
  );
}
