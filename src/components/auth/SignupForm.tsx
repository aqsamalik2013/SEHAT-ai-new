
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Textarea } from "../ui/textarea";
import { Progress } from "../ui/progress";
import { useFirebaseAuth, useFirestore } from "@/firebase/provider";

const formSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters."),
  age: z.coerce.number().int().positive("Please enter a valid age."),
  gender: z.enum(["Male", "Female", "Other"]),
  weight: z.coerce.number().positive("Please enter a valid weight in kg."),
  height: z.coerce.number().positive("Please enter a valid height in cm."),
  allergies: z.string().optional(),
  medicalHistory: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});


const Step1Fields: (keyof z.infer<typeof formSchema>)[] = ["fullName", "email", "password", "confirmPassword"];
const Step2Fields: (keyof z.infer<typeof formSchema>)[] = ["age", "gender", "weight", "height", "allergies", "medicalHistory"];


export default function SignupForm() {
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      age: undefined,
      gender: undefined,
      weight: undefined,
      height: undefined,
      allergies: "",
      medicalHistory: "",
    },
  });

  const handleNext = async () => {
    const isValid = await form.trigger(Step1Fields);
    if (isValid) {
      setStep(2);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth || !firestore) {
        toast({
            variant: "destructive",
            title: "Sign Up Failed",
            description: "Firebase is not initialized. Please try again later.",
        });
        return;
    }

    setIsLoading(true);
    let error = null;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: values.fullName,
      });

      const userProfileData = {
        fullName: values.fullName,
        email: values.email,
        age: values.age,
        gender: values.gender,
        weight: values.weight,
        height: values.height,
        allergies: values.allergies || "",
        medicalHistory: values.medicalHistory || "",
      };

      const userDocRef = doc(firestore, "users", user.uid);

      await setDoc(userDocRef, userProfileData)
        .catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: userProfileData,
          });
          errorEmitter.emit('permission-error', permissionError);
          // Re-throw to be caught by outer try-catch
          throw permissionError;
        });

      toast({
        title: "Account Created",
        description: "Welcome to Sehat AI!",
      });
      router.push("/dashboard");

    } catch (e: any) {
      error = e;
      if (error instanceof FirestorePermissionError) {
        setIsLoading(false);
        return; 
      }
      
      let errorMessage = "An unknown error occurred.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already associated with an account.";
      }
      console.error("Sign up error:", error);
      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: errorMessage,
      });
      setStep(1); // Go back to step 1 if auth fails
    } finally {
      if (!(error instanceof FirestorePermissionError)) {
        setIsLoading(false);
      }
    }
  }

  return (
    <Card className="w-full max-w-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="pt-6">
            <div className="mb-6">
                <Progress value={step === 1 ? 50 : 100} className="w-full" />
                <p className="text-center text-sm text-muted-foreground mt-2">Step {step} of 2</p>
            </div>
          
            {step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="fullName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input placeholder="name@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <FormField control={form.control} name="allergies" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Allergies (optional)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Penicillin, Peanuts, Pollen" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="medicalHistory" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Past Medical History (optional)</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Asthma, Hypertension, Diabetes" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <div className="w-full flex justify-between gap-4">
              {step === 2 && (
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="w-full">
                  Back
                </Button>
              )}
              {step === 1 && (
                <Button type="button" onClick={handleNext} className="w-full">
                  Next
                </Button>
              )}
              {step === 2 && (
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Log in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
