"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFirestore } from "@/firebase/provider";
import { useAuth } from "@/hooks/use-auth";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { HandHeart, Loader2 } from "lucide-react";
import { addDonationMock } from "@/lib/mocks/donations";

export default function DonateMedicinesPage() {
  const firestore = useFirestore();
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    expiry: "",
    quantity: "",
    notes: "",
  });
  const [imageData, setImageData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const submitDonation = async () => {
    if (!form.name || !form.expiry || !form.quantity) {
      setError("Please fill required fields.");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (firestore && user) {
        const donationsRef = collection(firestore, "donations");
        await addDoc(donationsRef, {
          name: form.name,
          expiry: form.expiry,
          quantity: form.quantity,
          notes: form.notes,
          imageData: imageData || null,
          claimedBy: null,
          createdBy: user.uid,
          createdAt: Timestamp.now(),
        });
      } else {
        addDonationMock({
          name: form.name,
          expiry: form.expiry,
          qty: Number(form.quantity),
          notes: form.notes,
          image: imageData || "/placeholder.png",
        });
      }
      const pickupInstructions = `Donation submitted successfully!

Pickup Instructions:
• Contact: Community Health Center
• Address: 123 Health Street, City
• Hours: Monday-Friday, 9 AM - 5 PM
• Phone: (555) 123-4567

Drop-off Instructions:
• You can also drop off at any participating pharmacy
• Look for the "Medicine Donation" bin
• Ensure medicines are in original packaging

Thank you for your contribution!`;
      
      setSuccess(pickupInstructions);
      setForm({ name: "", expiry: "", quantity: "", notes: "" });
      setImageData(null);
    } catch (err) {
      console.error(err);
      setError("Could not submit donation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-5xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <HandHeart className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Donate Medicines</h1>
          <p className="text-muted-foreground">Share unused medicines with the community.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Donation Details</CardTitle>
          <CardDescription>Provide basic information to help others.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="Medicine name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            type="date"
            placeholder="Expiry date"
            value={form.expiry}
            onChange={(e) => setForm((p) => ({ ...p, expiry: e.target.value }))}
          />
          <Input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
          />
          <Textarea
            placeholder="Notes (e.g., storage instructions)"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <Input type="file" accept="image/*" onChange={onImageChange} />
          {imageData && <p className="text-xs text-muted-foreground">Image attached</p>}
          <Button onClick={submitDonation} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Submit donation
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && (
            <div className="rounded-lg border bg-green-50 dark:bg-green-950/20 p-4">
              <h3 className="font-semibold mb-2 text-green-800 dark:text-green-200">Donate Medicines</h3>
              <p className="text-sm whitespace-pre-wrap text-green-700 dark:text-green-300">{success}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

