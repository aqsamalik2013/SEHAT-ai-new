
import SymptomForm from "@/components/symptoms/SymptomForm";
import { HeartPulse } from "lucide-react";

export default function SymptomsPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <HeartPulse className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Symptom Checker
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Select the area of your body that's bothering you and describe your symptoms. Our AI will provide a preliminary analysis.
        </p>
      </div>
      <SymptomForm />
    </div>
  );
}
