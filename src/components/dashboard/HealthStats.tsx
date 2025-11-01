
"use client";

import { UserProfileData } from "./UserProfile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Gauge, PersonStanding, Ruler } from "lucide-react";
import { calculateBMI } from "@/lib/utils";

interface HealthStatsProps {
    profile: UserProfileData;
}

const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
    <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
        <div className="p-2 bg-primary/10 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-bold text-lg text-foreground">{value}</p>
        </div>
    </div>
);


export default function HealthStats({ profile }: HealthStatsProps) {
    const { bmi, category } = calculateBMI(profile.weight, profile.height);

    const getBmiColor = () => {
        if (category === "Underweight" || category === "Obese") return "text-destructive";
        if (category === "Overweight") return "text-orange-500";
        return "text-green-500";
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Activity />
                    Health Stats
                </CardTitle>
                <CardDescription>A quick look at your key metrics.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-center p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Your Body Mass Index (BMI)</p>
                    <p className={`text-4xl font-bold ${getBmiColor()}`}>{bmi.toFixed(1)}</p>
                    <p className={`font-semibold ${getBmiColor()}`}>{category}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <StatCard icon={<Gauge className="h-5 w-5 text-primary"/>} label="Weight" value={`${profile.weight} kg`} />
                   <StatCard icon={<Ruler className="h-5 w-5 text-primary"/>} label="Height" value={`${profile.height} cm`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <StatCard icon={<PersonStanding className="h-5 w-5 text-primary"/>} label="Age" value={`${profile.age} yrs`} />
                    <StatCard icon={<PersonStanding className="h-5 w-5 text-primary"/>} label="Gender" value={profile.gender} />
                </div>
            </CardContent>
        </Card>
    )
}
