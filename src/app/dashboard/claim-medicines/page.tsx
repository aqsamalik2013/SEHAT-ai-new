"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFirestore } from "@/firebase/provider";
import { useAuth } from "@/hooks/use-auth";
import { collection, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { ShoppingBasket, Loader2 } from "lucide-react";
import { claimDonationMock, listDonationsMock, type MockDonation } from "@/lib/mocks/donations";

type Donation = {
  id: string;
  name: string;
  expiry?: string;
  quantity?: string;
  imageData?: string | null;
  notes?: string;
  claimedBy?: string | null;
  available?: boolean;
};

export default function ClaimMedicinesPage() {
  const firestore = useFirestore();
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDonations = async () => {
    setLoading(true);
    setError(null);
    try {
      if (firestore) {
        const ref = collection(firestore, "donations");
        const q = query(ref, where("claimedBy", "==", null));
        const snap = await getDocs(q);
        setDonations(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })));
        return;
      }
    } catch (err) {
      console.warn("Falling back to mock donations", err);
    }
    const mock = listDonationsMock().filter((d) => d.available);
    setDonations(
      mock.map((d) => ({
        id: d.id,
        name: d.name,
        expiry: d.expiry,
        quantity: d.qty?.toString(),
        imageData: d.image,
        notes: d.notes,
        claimedBy: d.claimedBy,
        available: d.available,
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    loadDonations();
  }, [firestore]);

  const claim = async (id: string, medicineName: string) => {
    if (!user) return;
    setClaimingId(id);
    setError(null);
    try {
      if (firestore) {
        const ref = doc(firestore, "donations", id);
        await updateDoc(ref, { claimedBy: user.uid });
      } else {
        claimDonationMock(id, user.uid);
      }
      
      // Show pickup instructions
      const pickupInfo = `Claim Medicines

Medicine: ${medicineName}
Status: Reserved for you

Pickup Instructions:
• Location: Community Health Center, 123 Health Street
• Hours: Monday-Friday, 9 AM - 5 PM
• Bring: Valid ID and confirmation
• Contact: (555) 123-4567

Please collect within 7 days. Thank you!`;
      
      alert(pickupInfo);
      await loadDonations();
    } catch (err) {
      console.error(err);
      setError("Unable to claim this donation.");
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="container max-w-5xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingBasket className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Claim Medicines</h1>
          <p className="text-muted-foreground">Request available donated medicines.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Claim Medicines</CardTitle>
          <CardDescription>Request available donated medicines. Pickup instructions will be provided after claiming.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!loading && donations.length === 0 && (
            <p className="text-sm text-muted-foreground">No donations available right now.</p>
          )}
          <div className="grid gap-3">
            {donations.map((donation) => (
              <div key={donation.id} className="rounded-lg border p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-semibold">{donation.name}</p>
                  {donation.quantity && <p className="text-sm text-muted-foreground">Qty: {donation.quantity}</p>}
                  {donation.expiry && <p className="text-xs text-muted-foreground">Expires: {donation.expiry}</p>}
                  {donation.notes && <p className="text-xs text-muted-foreground">{donation.notes}</p>}
                  {donation.imageData && (
                    <img src={donation.imageData} alt={donation.name} className="h-24 w-24 object-cover rounded border" />
                  )}
                </div>
                <Button onClick={() => claim(donation.id, donation.name)} disabled={claimingId === donation.id}>
                  {claimingId === donation.id && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Claim
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

