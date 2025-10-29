
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Input } from "../ui/input";
import { analyzeSymptoms, type SymptomAnalysisOutput } from "@/ai/ai-symptom-analysis";
import { Separator } from "../ui/separator";

const formSchema = z.object({
  symptoms: z.string().min(10, "Please describe your symptoms in at least 10 characters."),
  allergies: z.string().optional(),
  medicalHistory: z.string().optional(),
});

export default function SymptomForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SymptomAnalysisOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: "",
      allergies: "",
      medicalHistory: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to analyze symptoms." });
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const aiResult = await analyzeSymptoms({
        symptoms: values.symptoms,
        allergies: values.allergies || 'None',
        medicalHistory: values.medicalHistory || 'None',
      });

      await addDoc(collection(db, `analyses/${user.uid}/entries`), {
        symptoms: values.symptoms,
        allergies: values.allergies,
        medicalHistory: values.medicalHistory,
        analysis: aiResult.analysis,
        recommendations: aiResult.recommendations,
        createdAt: serverTimestamp(),
        userId: user.uid,
      });

      setAnalysisResult(aiResult);
      toast({ title: "Analysis Complete", description: "Your AI-powered analysis is ready." });
      form.reset();

    } catch (error: any) {
      console.error("Symptom analysis failed:", error);
      toast({ variant: "destructive", title: "Analysis Failed", description: "An error occurred during analysis. Please try again." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Enter Your Health Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Main Symptoms</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., persistent headache, cough, and fatigue for 3 days" rows={5} {...field} />
                    </FormControl>
                    <FormDescription>Describe your symptoms in as much detail as possible for a more accurate analysis.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="allergies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Known Allergies (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Penicillin, Peanuts" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="medicalHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Past Medical History (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Asthma, Hypertension" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} size="lg">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Analyze Symptoms"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
        <div className="mt-8 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">AI is analyzing your symptoms. Please wait...</p>
        </div>
      )}

      {analysisResult && (
        <Card className="mt-8 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Health Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div>
                <h3 className="font-semibold text-lg text-primary">Potential Analysis</h3>
                <p className="text-foreground leading-relaxed mt-1">{analysisResult.analysis}</p>
             </div>
             <Separator />
              <div>
                <h3 className="font-semibold text-lg text-primary">Recommendations</h3>
                <p className="text-foreground leading-relaxed mt-1">{analysisResult.recommendations}</p>
              </div>

            <p className="mt-6 text-sm text-muted-foreground italic">
              <strong>Disclaimer:</strong> This summary is generated by an AI and is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
