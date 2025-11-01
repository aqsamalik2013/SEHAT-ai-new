
"use client";

import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { FileText, History } from "lucide-react";

interface Analysis {
  id: string;
  symptoms: string;
  analysis: string;
  recommendations: string;
  createdAt: Timestamp;
}

export default function RecentAnalyses({ userId }: { userId: string }) {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    const q = query(collection(db, `analyses/${userId}/entries`), orderBy("createdAt", "desc"), limit(5));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const analysesData: Analysis[] = [];
      querySnapshot.forEach((doc) => {
        analysesData.push({ id: doc.id, ...doc.data() } as Analysis);
      });
      setAnalyses(analysesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching recent analyses:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return 'Just now';
    return timestamp.toDate().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <History />
            Recent Analyses
        </CardTitle>
        <CardDescription>Here are your most recent symptom analyses.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
          </div>
        ) : analyses.length > 0 ? (
          <div className="space-y-4">
            {analyses.map(analysis => (
              <div key={analysis.id} className="border p-4 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-grow">
                    <p className="font-semibold text-primary">Symptoms</p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{analysis.symptoms}</p>
                    <p className="font-semibold text-primary mt-2">AI Analysis</p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{analysis.analysis}</p>
                  </div>
                  <Badge variant="outline" className="flex-shrink-0">{formatDate(analysis.createdAt)}</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-2 text-sm font-semibold text-foreground">No analyses yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Start a new symptom check to see your results here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
