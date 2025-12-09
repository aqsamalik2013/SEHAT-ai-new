
"use client";

import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { doc, getDoc, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { type UserProfileData } from '@/components/dashboard/UserProfile';
import { Skeleton } from '@/components/ui/skeleton';
import HealthStats from '@/components/dashboard/HealthStats';
import HealthTip from '@/components/dashboard/HealthTip';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useFirestore } from '@/firebase/provider';
import { getHealthTipOfDay } from '@/lib/health-tips';
import { AlarmClock, ArrowRight, HandHeart, Pill, Scan, Sparkles } from 'lucide-react';
import { availableDonationCountMock } from '@/lib/mocks/donations';
import { nextReminderMock } from '@/lib/mocks/reminders';

export default function DashboardPage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [nextReminder, setNextReminder] = useState<{ title: string; time?: Date } | null>(null);
  const [donationsAvailable, setDonationsAvailable] = useState<number | null>(null);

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

  const fetchNextReminder = useCallback(async () => {
    if (firestore && user) {
      try {
        const remindersRef = collection(firestore, 'reminders');
        const q = query(
          remindersRef,
          where('userId', '==', user.uid),
          orderBy('scheduledAt', 'asc'),
          limit(1)
        );
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const docData = snapshot.docs[0].data();
          setNextReminder({
            title: docData.title,
            time: docData.scheduledAt?.toDate ? docData.scheduledAt.toDate() : undefined,
          });
          return;
        }
      } catch (error) {
        console.warn('Falling back to mock reminder:', error);
      }
    }
    const mock = nextReminderMock();
    setNextReminder(
      mock
        ? {
            title: mock.title,
            time: mock.time ? new Date(mock.time) : undefined,
          }
        : null
    );
  }, [firestore, user]);

  const fetchDonationCount = useCallback(async () => {
    if (firestore) {
      try {
        const donationsRef = collection(firestore, 'donations');
        const q = query(donationsRef, where('claimedBy', '==', null));
        const snapshot = await getDocs(q);
        setDonationsAvailable(snapshot.size);
        return;
      } catch (error) {
        console.warn('Falling back to mock donation count:', error);
      }
    }
    setDonationsAvailable(availableDonationCountMock());
  }, [firestore]);

  useEffect(() => {
    fetchProfile();
    fetchNextReminder();
    fetchDonationCount();
  }, [fetchProfile, fetchNextReminder, fetchDonationCount]);

  const isProfileComplete = profile && profile.fullName && profile.age;
  const tipOfDay = useMemo(() => getHealthTipOfDay(), []);
  const featureCards = [
    { href: '/dashboard/scan-prescription', title: 'Scan Prescription', icon: Scan },
    { href: '/dashboard/explain-medicines', title: 'Explain Medicines', icon: Pill },
    { href: '/dashboard/find-generics', title: 'Find Cheaper Generics', icon: Sparkles },
    { href: '/dashboard/smart-reminders', title: 'Smart Reminders', icon: AlarmClock },
    { href: '/dashboard/donate-medicines', title: 'Donate Medicines', icon: HandHeart },
    { href: '/dashboard/claim-medicines', title: 'Claim Medicines', icon: ArrowRight },
  ];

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

      {/* New dashboard extensions */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Reminder</CardTitle>
            <CardDescription>Stay on track with your health tasks.</CardDescription>
          </CardHeader>
          <CardContent>
            {nextReminder ? (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-lg font-semibold">{nextReminder.title}</p>
                  {nextReminder.time && (
                    <p className="text-sm text-muted-foreground">
                      {nextReminder.time.toLocaleString()}
                    </p>
                  )}
                </div>
                <Button asChild variant="outline">
                  <Link href="/dashboard/smart-reminders">View all</Link>
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-lg font-semibold">No reminders yet</p>
                  <p className="text-sm text-muted-foreground">Create one to get started.</p>
                </div>
                <Button asChild>
                  <Link href="/dashboard/smart-reminders">Create reminder</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Community Donations</CardTitle>
            <CardDescription>Available donated medicines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-3xl font-bold">{donationsAvailable ?? '—'}</p>
            <Button asChild className="w-full">
              <Link href="/dashboard/claim-medicines">Claim medicines</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/donate-medicines">Donate medicines</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Health Tip of the Day</CardTitle>
            <CardDescription>Quick, actionable guidance.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border p-4">
              <p className="text-lg font-semibold">{tipOfDay.title}</p>
              <p className="text-muted-foreground mt-2">{tipOfDay.body}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Feature Shortcuts</CardTitle>
            <CardDescription>Jump into popular tools.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3">
            {featureCards.map(card => (
              <Button key={card.href} asChild variant="outline" className="justify-start gap-2">
                <Link href={card.href}>
                  <card.icon className="h-4 w-4" />
                  {card.title}
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
