import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-medical-illustration');

  return (
    <div className="w-full bg-gradient-to-b from-primary/5 via-background to-background">
      <div className="container mx-auto">
        <section className="relative py-20 md:py-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center md:text-left">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
                <span className="block">Welcome to</span>
                <span className="block text-primary">Sehat AI</span>
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl max-w-xl mx-auto md:mx-0">
                Your intelligent health partner. Analyze your symptoms, manage your health profile, and gain valuable insights, all powered by AI.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button asChild size="lg">
                  <Link href="/login">
                    Get Started <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/signup">Create Account</Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              {heroImage && (
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl shadow-primary/20">
                  <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    className="object-cover"
                    data-ai-hint={heroImage.imageHint}
                    priority
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
