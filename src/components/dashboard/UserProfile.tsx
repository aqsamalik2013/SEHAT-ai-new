import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "../ui/separator";

export type UserProfileData = {
  fullName: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  allergies?: string;
  medicalHistory?: string;
};

interface UserProfileProps {
  profile: UserProfileData;
}

const ProfileDetail = ({ label, value, isBlock = false }: { label: string, value?: string | number, isBlock?: boolean }) => {
  if (!value) return null;

  return (
    <div className={`flex justify-between ${isBlock ? 'flex-col items-start' : 'items-center'} border-b pb-2 last:border-b-0`}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`font-semibold text-foreground ${isBlock ? 'text-sm mt-1' : ''}`}>{value}</p>
    </div>
  );
};


export default function UserProfile({ profile }: UserProfileProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Your Health Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ProfileDetail label="Full Name" value={profile.fullName} />
        <ProfileDetail label="Age" value={`${profile.age} years`} />
        <ProfileDetail label="Gender" value={profile.gender} />
        <ProfileDetail label="Weight" value={`${profile.weight} kg`} />
        <ProfileDetail label="Height" value={`${profile.height} cm`} />
        
        {(profile.allergies || profile.medicalHistory) && <Separator className="my-4"/>}

        <ProfileDetail label="Allergies" value={profile.allergies || "None specified"} isBlock={true}/>
        <ProfileDetail label="Medical History" value={profile.medicalHistory || "None specified"} isBlock={true}/>
      </CardContent>
    </Card>
  );
}
