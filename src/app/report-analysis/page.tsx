
import ReportAnalysisForm from "@/components/symptoms/ReportAnalysisForm";
import { FileScan } from "lucide-react";

export default function ReportAnalysisPage() {
  return (
    <div className="container max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <FileScan className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          AI Medical Report Analysis
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Upload an image of a medical report, and our AI will provide a simplified explanation. This is not a medical diagnosis.
        </p>
      </div>
      <ReportAnalysisForm />
    </div>
  );
}
