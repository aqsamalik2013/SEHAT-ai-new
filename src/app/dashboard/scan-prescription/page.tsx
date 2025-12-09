"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Scan, Stethoscope } from "lucide-react";
import { mockPrescriptionText } from "@/lib/mocks/prescription";

export default function ScanPrescriptionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [explainResult, setExplainResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setExtractedText("");
      setExplainResult(null);
      setError(null);
    }
  };

  const runOCR = async () => {
    if (!file) {
      setExtractedText(mockPrescriptionText());
      return;
    }
    setIsProcessing(true);
    setError(null);
    try {
      const Tesseract = await import("tesseract.js");
      const { data } = await Tesseract.recognize(file, "eng");
      const text = data.text?.trim();
      if (!text) {
        setExtractedText(mockPrescriptionText());
      } else {
        setExtractedText(text);
      }
    } catch (err) {
      console.error("OCR failed:", err);
      setExtractedText(mockPrescriptionText());
      setError("OCR unavailable, using mock extraction instead.");
    } finally {
      setIsProcessing(false);
    }
  };

  const explainPrescription = async () => {
    if (!extractedText) return;
    setIsProcessing(true);
    setError(null);
    try {
      // Parse medicines from extracted text
      let medicines: Array<{ name: string; dosage?: string; frequency?: string }> = [];
      try {
        const parsed = JSON.parse(extractedText);
        if (parsed.medicines && Array.isArray(parsed.medicines)) {
          medicines = parsed.medicines;
        }
      } catch {
        // If not JSON, try to extract medicine names from text
        const lines = extractedText.split('\n').filter(l => l.trim());
        medicines = lines.slice(0, 5).map(line => ({ name: line.split(/\s+/)[0] || "Medicine" }));
      }

      // If no medicines found, use default
      if (medicines.length === 0) {
        medicines = [{ name: "Medicine", dosage: "As prescribed", frequency: "As needed" }];
      }

      // Explain each medicine
      const explanations: string[] = [];
      for (const med of medicines) {
        const medQuery = `${med.name} ${med.dosage || ''} ${med.frequency || ''}`.trim();
        const res = await fetch("/api/explain-medicine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: medQuery }),
        });
        if (res.ok) {
          const json = await res.json();
          explanations.push(json.result || `About ${med.name}\n\nPurpose: General medication\nHow it works: As prescribed by doctor\nSide effects: Consult your doctor\nSafety note: Follow prescription instructions.`);
        }
      }

      setExplainResult(explanations.join('\n\n---\n\n'));
    } catch (err) {
      console.error(err);
      setError("Could not explain the prescription right now. Please retry.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container max-w-5xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Scan className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Scan Prescription</h1>
          <p className="text-muted-foreground">Upload or capture a prescription to extract medicines and instructions.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload or Capture</CardTitle>
          <CardDescription>Use a clear photo for best results.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input type="file" accept="image/*" onChange={handleFileChange} />
          <div className="flex gap-3">
            <Button onClick={runOCR} disabled={isProcessing}>
              {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Run OCR
            </Button>
            <Button variant="secondary" onClick={() => setExtractedText("")} disabled={isProcessing}>
              Clear
            </Button>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Extracted Text</CardTitle>
          <CardDescription>Review and edit if needed before explanation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            rows={10}
            placeholder="Extracted prescription details will appear here..."
          />
          <Button onClick={explainPrescription} disabled={!extractedText || isProcessing}>
            {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Stethoscope className="mr-2 h-4 w-4" />
            Explain Prescription
          </Button>
          {explainResult && (
            <div className="rounded-lg border p-4 bg-muted/50 space-y-3">
              <h3 className="font-semibold text-lg mb-3">Prescription Explanation</h3>
              <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                {explainResult}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

