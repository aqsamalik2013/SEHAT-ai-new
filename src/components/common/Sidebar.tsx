
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HeartPulse,
  LayoutDashboard,
  LogOut,
  MessageSquarePlus,
  Scan,
  FileScan,
  CircleUserRound,
  Stethoscope,
  Pill,
  AlarmClock,
  HandHeart,
  ShoppingBasket,
  BadgeDollarSign
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { signOut } from "firebase/auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "../theme/ThemeToggle";
import { useFirebaseAuth } from '@/firebase/provider';

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/symptoms", icon: HeartPulse, label: "Symptom Check" },
  { href: "/dashboard/skin-analysis", icon: Scan, label: "Skin Analysis" },
  { href: "/dashboard/report-analysis", icon: FileScan, label: "Report Analysis" },
  { href: "/dashboard/health-chat", icon: MessageSquarePlus, label: "AI Health Chat" },
  { href: "/dashboard/scan-prescription", icon: Stethoscope, label: "Scan Prescription" },
  { href: "/dashboard/explain-medicines", icon: Pill, label: "Explain Medicines" },
  { href: "/dashboard/find-generics", icon: BadgeDollarSign, label: "Find Cheaper Generics" },
  { href: "/dashboard/smart-reminders", icon: AlarmClock, label: "Smart Reminders" },
  { href: "/dashboard/donate-medicines", icon: HandHeart, label: "Donate Medicines" },
  { href: "/dashboard/claim-medicines", icon: ShoppingBasket, label: "Claim Medicines" },
  { href: "/dashboard/profile", icon: CircleUserRound, label: "Profile"},
];

const NavLink = ({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ElementType;
  label:string;
}) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
        isActive && "bg-muted text-primary"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
};

export default function Sidebar() {
  const { user } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push("/login");
  };

  const getInitials = (email?: string | null) => {
    if (!email) return "U";
    const nameParts = email.split('@')[0];
    return nameParts.substring(0, 2).toUpperCase();
  };

  return (
    <div className="hidden border-r bg-background md:block w-64 flex-shrink-0">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <HeartPulse className="h-6 w-6 text-primary" />
            <span className="">Sehat AI</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {navItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4 border-t">
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start text-left h-auto px-2 py-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />
                      <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-1 text-left">
                      <p className="text-sm font-medium leading-none">
                        {user.displayName || "User"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
