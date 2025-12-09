"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BadgeDollarSign, Search } from "lucide-react";
import { genericCatalog, type GenericOption } from "@/lib/generic-data";
import { findGenericsMock } from "@/lib/mocks/generics";

export default function FindGenericsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GenericOption[] | null>(null);

  const handleSearch = () => {
    const key = query.trim().toLowerCase();
    const catalogResults = genericCatalog[key];
    if (catalogResults && catalogResults.length > 0) {
      setResults(catalogResults);
    } else {
      const mock = findGenericsMock(query);
      setResults(
        mock.map((m) => ({
          name: m.generic,
          brand: m.brand,
          price: `$${m.price}`,
          availability: m.availability,
        }))
      );
    }
  };

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="flex items-center gap-3">
        <BadgeDollarSign className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Find Cheaper Generics</h1>
          <p className="text-muted-foreground">Compare generic alternatives, pricing, and availability.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
          <CardDescription>Enter a medicine name to see generic options.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder="e.g., Atorvastatin"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button onClick={handleSearch} disabled={!query.trim()}>
              <Search className="h-4 w-4 mr-2" />
              Find
            </Button>
          </div>

          {results === null && query && (
            <p className="text-sm text-muted-foreground">No data found yet. Try a different medicine.</p>
          )}

          {results && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/40 p-4">
                <h3 className="text-xl font-semibold mb-4">Cheaper Generics for {query || "Medicine"}</h3>
                <div className="grid gap-3">
                  {results.map((item, idx) => (
                    <div key={idx} className="border rounded-lg p-3 bg-background">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.brand}</p>
                      <p className="text-sm mt-1"><span className="font-semibold">Price:</span> {item.price}</p>
                      <p className="text-xs text-muted-foreground mt-1">{item.availability}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 italic">
                  Educational purposes only. Consult a doctor before use.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

