"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Pill } from "lucide-react";

export default function ExplainMedicinesPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExplain = async () => {
    if (!query) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/explain-medicine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setResult(json.result ?? "No result");
    } catch (err) {
      console.error(err);
      setError("Could not fetch explanation right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Pill className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Explain Medicines</h1>
          <p className="text-muted-foreground">Understand purpose, usage, side effects, and cheaper generics.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enter medicine name or prescription text</CardTitle>
          <CardDescription>We’ll generate a concise, safe explanation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="e.g., Atorvastatin 10mg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Textarea
            placeholder="Or paste prescription details here..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
          />
          <Button onClick={handleExplain} disabled={!query || loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Explain
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {result && (
            <div className="rounded-lg border bg-muted/40 p-4 space-y-3">
              <h3 className="font-semibold text-lg mb-3">Result</h3>
              <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                {result}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

