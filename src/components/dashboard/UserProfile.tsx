
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Separator } from "../ui/separator";
import { useAuth as useAppAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { Loader2, User } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase/provider";

export type UserProfileData = {
  fullName: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  allergies?: string;
  medicalHistory?: string;
};

interface UserProfileProps {
  profile: UserProfileData;
  onProfileUpdate: (newProfile: UserProfileData) => void;
}

const formSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  age: z.coerce.number().int().positive("Please enter a valid age."),
  gender: z.enum(["Male", "Female", "Other"]),
  weight: z.coerce.number().positive("Please enter a valid weight in kg."),
  height: z.coerce.number().positive("Please enter a valid height in cm."),
  allergies: z.string().optional(),
  medicalHistory: z.string().optional(),
});

const ProfileDetail = ({ label, value }: { label: string; value?: string | number }) => {
  if (value === null || value === undefined) return null;
  const displayValue = typeof value === 'string' && !value.trim() ? "None specified" : value;

  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-semibold text-foreground mt-1">{displayValue}</p>
    </div>
  );
};

export default function UserProfile({ profile, onProfileUpdate }: UserProfileProps) {
  const { user } = useAppAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  // Start in editing mode if the profile is incomplete (e.g., no fullName)
  const [isEditing, setIsEditing] = useState(!profile.fullName);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: profile.fullName || "",
      age: profile.age || undefined,
      gender: (profile.gender === "Male" || profile.gender === "Female" || profile.gender === "Other") 
        ? profile.gender as "Male" | "Female" | "Other" 
        : undefined,
      weight: profile.weight || undefined,
      height: profile.height || undefined,
      allergies: profile.allergies || "",
      medicalHistory: profile.medicalHistory || "",
    },
  });
  
  useEffect(() => {
    // If the profile prop updates (e.g., after initial load), reset the form
    // and determine if we should be in editing mode.
    form.reset({
      fullName: profile.fullName || "",
      age: profile.age || undefined,
      gender: (profile.gender === "Male" || profile.gender === "Female" || profile.gender === "Other") 
        ? profile.gender as "Male" | "Female" | "Other" 
        : undefined,
      weight: profile.weight || undefined,
      height: profile.height || undefined,
      allergies: profile.allergies || "",
      medicalHistory: profile.medicalHistory || "",
    });
    setIsEditing(!profile.fullName);
  }, [profile, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user || !firestore) return;
    setIsLoading(true);
    try {
      const userDocRef = doc(firestore, 'users', user.uid);
      const fullProfileData = { ...values, email: user.email };
      await setDoc(userDocRef, fullProfileData, { merge: true });
      onProfileUpdate(values);
setIsEditing(false);
      toast({ title: "Profile Updated", description: "Your health profile has been successfully saved." });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ variant: "destructive", title: "Update Failed", description: "Could not save your profile. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  if (isEditing) {
    return (
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Edit Your Health Profile</CardTitle>
              {!profile.fullName && <CardDescription>Please complete your profile to continue.</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="fullName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="age" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl><Input type="number" placeholder="30" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="gender" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="weight" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (kg)</FormLabel>
                    <FormControl><Input type="number" placeholder="70" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                 <FormField control={form.control} name="height" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (cm)</FormLabel>
                    <FormControl><Input type="number" placeholder="175" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="allergies" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Allergies (optional)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Penicillin, Peanuts, Pollen" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="medicalHistory" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Past Medical History (optional)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Asthma, Hypertension, Diabetes" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
            </CardContent>
            <CardFooter className="justify-end gap-2">
              {!!profile.fullName && <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>}
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="flex items-center gap-2">
                <User />
                Your Health Profile
            </CardTitle>
            <CardDescription>A summary of your personal and health information.</CardDescription>
        </div>
        <Button variant="outline" onClick={() => setIsEditing(true)}>Edit Profile</Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6">
          <ProfileDetail label="Full Name" value={profile.fullName} />
          <ProfileDetail label="Age" value={`${profile.age} years`} />
          <ProfileDetail label="Gender" value={profile.gender} />
          <ProfileDetail label="Weight" value={`${profile.weight} kg`} />
          <ProfileDetail label="Height" value={`${profile.height} cm`} />
        </div>
        
        <Separator />

        <div className="space-y-4">
          <ProfileDetail label="Allergies" value={profile.allergies} />
          <ProfileDetail label="Medical History" value={profile.medicalHistory} />
        </div>
      </CardContent>
    </Card>
  );
}
