
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight, ClipboardPenLine, HeartPulse, ShieldCheck, Sparkles, UserPlus, Activity, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const features = [
  {
    icon: <UserPlus className="h-10 w-10 text-primary" />,
    title: "Create Your Health Profile",
    description: "Securely store your medical history, allergies, and health metrics in one place. Your comprehensive profile helps our AI provide more personalized insights.",
  },
  {
    icon: <ClipboardPenLine className="h-10 w-10 text-primary" />,
    title: "Describe Your Symptoms",
    description: "Use our intuitive interface to detail your symptoms. The more information you provide, the more accurate the AI-powered analysis will be.",
  },
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: "Receive AI-Powered Analysis",
    description: "Our advanced AI analyzes your symptoms against your health profile to provide a potential analysis and data-driven recommendations.",
  },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-medical-illustration');

  return (
    <div className="w-full bg-background text-foreground">
      {/* Hero Section */}
      <section className="bg-primary/5">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center py-20 md:py-32">
          <div className="space-y-6 text-center md:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Intelligent Health Insights,
              <span className="block text-primary">Instantly</span>
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl max-w-xl mx-auto md:mx-0">
              Analyze your symptoms, manage your health profile, and gain valuable insights with your personal AI health partner.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Button asChild size="lg">
                <Link href="/signup">
                  Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative h-full min-h-[300px] md:min-h-0 flex items-center justify-center">
            <div className="aspect-square w-full max-w-[400px] bg-background rounded-2xl shadow-2xl shadow-primary/20 flex items-center justify-center p-8">
              <div className="text-center">
                <h2 className="text-7xl font-bold tracking-tighter">
                  <span className="text-foreground">Sehat</span>
                  <span className="text-primary">AI</span>
                </h2>
                <p className="text-muted-foreground mt-2">Your Smart Health Partner</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">How It Works</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Get personalized health insights in three simple steps.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center p-8 border-t-4 border-t-primary shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
                <div className="flex justify-center items-center h-16 w-16 rounded-full bg-primary/10 mx-auto">
                  {feature.icon}
                </div>
                <h3 className="mt-6 text-xl font-bold">{feature.title}</h3>
                <p className="mt-2 text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto text-center">
            <HeartPulse className="h-12 w-12 text-primary mx-auto mb-4"/>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Take Control of Your Health Today
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of users who are using AI to better understand their health. Create your free account and get your first analysis in minutes.
            </p>
            <div className="mt-8">
              <Button asChild size="lg">
                <Link href="/signup">
                  Sign Up Now <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
        </div>
      </section>
    </div>
  );
}
