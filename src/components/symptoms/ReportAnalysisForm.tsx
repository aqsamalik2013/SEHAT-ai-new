
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useRef, useState } from "react";
import { Loader2, Sparkles, Upload, BookOpen, CheckCircle, AlertTriangle, FileUp } from "lucide-react";
import { analyzeMedicalReport, type ReportAnalysisOutput } from "@/ai/flows/report-analysis-flow";
import { Separator } from "../ui/separator";
import Image from "next/image";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";

const formSchema = z.object({
  prompt: z.string().optional(),
  image: z.any().refine(file => file instanceof FileList && file.length > 0, "An image of the report is required."),
});

export default function ReportAnalysisForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ReportAnalysisOutput | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
      image: undefined,
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 4 * 1024 * 1024) {
        toast({
            variant: "destructive",
            title: "File Too Large",
            description: "Please upload an image smaller than 4MB.",
        });
        form.setValue('image', undefined);
        setPreviewUrl(null);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("image", e.target.files as FileList);
    }
  };
  
  const fileReader = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to analyze a report." });
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const imageFile = values.image[0];
      const imageDataUri = await fileReader(imageFile);

      const aiResult = await analyzeMedicalReport({
        prompt: values.prompt,
        imageDataUri: imageDataUri
      });
      
      setAnalysisResult(aiResult);
      toast({ title: "Analysis Complete", description: "Your AI-powered report analysis is ready." });
      form.reset();
      setPreviewUrl(null);

    } catch (error: any) {
      console.error("Report analysis failed:", error);
      toast({ variant: "destructive", title: "Analysis Failed", description: error.message || "An error occurred during analysis. Please try again." });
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
              <CardTitle>Upload Medical Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div 
                className="relative aspect-video w-full rounded-lg border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                  {previewUrl ? (
                     <Image src={previewUrl} alt="Report preview" fill className="object-contain rounded-lg p-2" />
                  ) : (
                    <div className="text-center text-muted-foreground">
                        <FileUp className="mx-auto h-10 w-10 mb-2"/>
                        <p className="font-semibold">Click to upload report image</p>
                        <p className="text-xs">PNG, JPG, or WEBP up to 4MB</p>
                    </div>
                  )}
                  <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            type="file" 
                            className="hidden" 
                            ref={fileInputRef}
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleFileChange}
                          />
                        </FormControl>
                        <FormMessage className="absolute -bottom-6 left-0" />
                      </FormItem>
                    )}
                  />
              </div>

              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specific Questions (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., What does the 'WBC' count mean? Is there anything abnormal in the 'Impression' section?" rows={3} {...field} />
                    </FormControl>
                    <FormDescription>Ask anything specific you want to know about the report.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} size="lg">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing Report...
                  </>
                ) : (
                  "Analyze Medical Report"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
        <div className="mt-8 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">AI is analyzing your report. This may take a moment...</p>
        </div>
      )}

      {analysisResult && (
        <Card className="mt-8 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Report Analysis
            </CardTitle>
            <CardDescription>A simplified summary of the provided medical report.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><BookOpen /> Summary</h3>
                <div className="text-sm text-muted-foreground mt-1 pl-8">Report Type: <Badge variant="secondary">{analysisResult.reportType}</Badge></div>
                <p className="text-foreground leading-relaxed mt-2 pl-8 whitespace-pre-wrap">{analysisResult.overallSummary}</p>
             </div>
             <Separator />
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><AlertTriangle /> Key Findings</h3>
                <p className="text-sm text-muted-foreground mt-2 pl-8">Here are the most important points from the report, explained simply.</p>
                 <div className="space-y-4 mt-4 pl-8">
                    {analysisResult.keyFindings.map((item, index) => (
                       <div key={index} className="border-l-4 rounded p-4 border-border">
                         <h4 className="font-semibold">{item.finding}</h4>
                         <p className="text-sm text-muted-foreground mt-2"><strong>Explanation:</strong> {item.explanation}</p>
                         <p className="text-sm text-muted-foreground mt-1"><strong>Implication:</strong> {item.implication}</p>
                       </div>
                    ))}
                </div>
             </div>
             <Separator />
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><CheckCircle /> Next Steps</h3>
                <p className="text-foreground leading-relaxed mt-2 pl-8 whitespace-pre-wrap">{analysisResult.nextSteps}</p>
             </div>
             <Separator />
            <p className="mt-4 text-sm text-muted-foreground italic">
              <strong>Disclaimer:</strong> This summary is generated by an AI and is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider for an official interpretation of your results.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
