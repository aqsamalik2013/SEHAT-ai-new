import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type UserProfileData = {
  fullName: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
};

interface UserProfileProps {
  profile: UserProfileData;
}

const ProfileDetail = ({ label, value }: { label: string, value: string | number }) => (
  <div className="flex justify-between items-center border-b pb-2 last:border-b-0">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="font-semibold text-foreground">{value}</p>
  </div>
);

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
      </CardContent>
    </Card>
  );
}
