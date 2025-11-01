
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useRef, useState } from "react";
import { Loader2, Sparkles, Upload, FileText, CheckCircle, AlertTriangle } from "lucide-react";
import { analyzeSkinCondition, type SkinAnalysisOutput } from "@/ai/flows/skin-analysis-flow";
import { Separator } from "../ui/separator";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";

const formSchema = z.object({
  prompt: z.string().min(10, "Please describe the condition in at least 10 characters."),
  image: z.any().refine(file => file instanceof FileList && file.length > 0, "An image is required."),
});

export default function SkinAnalysisForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SkinAnalysisOutput | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  const placeholderImage = PlaceHolderImages.find(img => img.id === 'skin-analysis-placeholder');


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
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to analyze symptoms." });
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const imageFile = values.image[0];
      const imageDataUri = await fileReader(imageFile);

      const aiResult = await analyzeSkinCondition({
        prompt: values.prompt,
        imageDataUri: imageDataUri
      });
      
      setAnalysisResult(aiResult);
      toast({ title: "Analysis Complete", description: "Your AI-powered skin analysis is ready." });
      form.reset();
      setPreviewUrl(null);

    } catch (error: any) {
      console.error("Skin analysis failed:", error);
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
              <CardTitle>Describe the Condition & Upload Photo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div 
                className="relative aspect-video w-full rounded-lg border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                  {previewUrl ? (
                     <Image src={previewUrl} alt="Image preview" fill className="object-contain rounded-lg" />
                  ) : placeholderImage && (
                    <div className="text-center text-muted-foreground">
                        <Upload className="mx-auto h-10 w-10 mb-2"/>
                        <p className="font-semibold">Click to upload an image</p>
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
                    <FormLabel>Description of Condition</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., This rash appeared on my arm 2 days ago. It's itchy and red with small blisters." rows={3} {...field} />
                    </FormControl>
                    <FormDescription>Describe the symptoms, when they started, and any other relevant details.</FormDescription>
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
                    Analyzing Image...
                  </>
                ) : (
                  "Analyze Skin Condition"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
        <div className="mt-8 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">AI is analyzing your image. This may take a moment...</p>
        </div>
      )}

      {analysisResult && (
        <Card className="mt-8 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Skin Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><FileText /> Visual Description</h3>
                <p className="text-foreground leading-relaxed mt-2 pl-7 whitespace-pre-wrap">{analysisResult.visualDescription}</p>
             </div>
             <Separator />
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><AlertTriangle /> Potential Conditions (Ranked by Likelihood)</h3>
                <p className="text-sm text-muted-foreground mt-2 pl-7">Based on the visual analysis, here are some possibilities. These are not a diagnosis.</p>
                 <div className="space-y-4 mt-4 pl-7">
                    {analysisResult.differentialDiagnosis.map((item, index) => (
                       <div key={index} className="border-l-4 rounded p-4" style={{ borderColor: index === 0 ? 'hsl(var(--primary))' : 'hsl(var(--border))' }}>
                         <div className="flex justify-between items-center">
                           <h4 className="font-semibold">{item.condition}</h4>
                           {index === 0 && <Badge>Most Likely</Badge>}
                         </div>
                         <p className="text-sm text-muted-foreground mt-2"><strong>Reasoning:</strong> {item.reasoning}</p>
                       </div>
                    ))}
                </div>
             </div>
             <Separator />
             <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 text-primary"><CheckCircle /> Recommendations</h3>
                <p className="text-foreground leading-relaxed mt-2 pl-7 whitespace-pre-wrap">{analysisResult.recommendations}</p>
             </div>
             <Separator />
            <p className="mt-4 text-sm text-muted-foreground italic">
              <strong>Disclaimer:</strong> This summary is generated by an AI and is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
