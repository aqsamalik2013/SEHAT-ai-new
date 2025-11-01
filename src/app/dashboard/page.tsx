
"use client";

import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import UserProfile, { type UserProfileData } from '@/components/dashboard/UserProfile';
import RecentAnalyses from '@/components/dashboard/RecentAnalyses';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Stethoscope, User, History, Scan, FileScan, MessageSquarePlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
      ) : (
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Welcome Back, {profile?.fullName.split(' ')[0] || 'User'}!
        </h1>
      )}

      <div className="grid gap-8 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="profile"><User className="mr-2"/>Profile</TabsTrigger>
              <TabsTrigger value="history"><History className="mr-2"/>History</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-6">
              {loading ? (
                <Skeleton className="h-[500px] rounded-lg" />
              ) : (
                profile && <UserProfile profile={profile} onProfileUpdate={handleProfileUpdate} />
              )}
            </TabsContent>
            <TabsContent value="history" className="mt-6">
              {user && <RecentAnalyses userId={user.uid} />}
            </TabsContent>
          </Tabs>
        </div>
        <div className="lg:col-span-1 space-y-6">
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="text-primary"/> New Symptom Check
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Feeling unwell? Get a new AI-powered symptom analysis.</p>
              <Button asChild className="w-full">
                <Link href="/symptoms">Check Symptoms</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scan className="text-primary"/> New Skin Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Have a rash or skin issue? Let our AI take a look.</p>
              <Button asChild className="w-full">
                <Link href="/skin-analysis">Analyze Skin</Link>
              </Button>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileScan className="text-primary"/> New Report Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">Upload a medical report (X-ray, blood test, etc.) for an AI summary.</p>
              <Button asChild className="w-full">
                <Link href="/report-analysis">Analyze Report</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageSquarePlus className="text-primary"/> AI Health Chat
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">Ask our AI general health questions for quick, informative answers.</p>
                <Button asChild className="w-full">
                    <Link href="/health-chat">Start Chatting</Link>
                </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
