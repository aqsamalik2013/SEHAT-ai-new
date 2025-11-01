
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { UserProfileData } from "./UserProfile";
import { getHealthTip } from "@/ai/flows/health-tip-flow";

interface HealthTipProps {
    profile: UserProfileData;
}

export default function HealthTip({ profile }: HealthTipProps) {
    const [tip, setTip] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTip = async () => {
            setLoading(true);
            try {
                const result = await getHealthTip({
                    age: profile.age,
                    gender: profile.gender,
                    weight: profile.weight,
                    height: profile.height,
                });
                setTip(result.tip);
            } catch (error) {
                console.error("Failed to get health tip:", error);
                setTip("Could not load a health tip at this time. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        if (profile) {
            fetchTip();
        }
    }, [profile]);

    return (
        <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                    <Lightbulb />
                    AI Health Tip of the Day
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <p>Generating your personalized tip...</p>
                    </div>
                ) : (
                    <p className="text-foreground italic">"{tip}"</p>
                )}
            </CardContent>
        </Card>
    );
}
