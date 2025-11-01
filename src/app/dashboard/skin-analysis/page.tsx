
import SkinAnalysisForm from "@/components/symptoms/SkinAnalysisForm";
import { Scan } from "lucide-react";

export default function SkinAnalysisPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <Scan className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          AI Skin Analysis
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Upload a photo of a skin condition, and our AI will provide a visual analysis. This is not a medical diagnosis.
        </p>
      </div>
      <SkinAnalysisForm />
    </div>
  );
}
