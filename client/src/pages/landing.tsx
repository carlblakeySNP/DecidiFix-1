import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import heroBanner from "@assets/hero-banner-001_1764009139618.jpg";
import logo from "@assets/Decidifi-logo-002_1764013469717.png";
import contentImage from "@assets/img-01_1764013626554.jpg";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={logo} alt="Decidifi Logo" className="h-8 w-auto" />
            </div>
            <Button asChild data-testid="button-signin">
              <a href="/api/login">Sign In</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section with Banner Image */}
      <section className="relative py-8 lg:py-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={heroBanner}
            alt="Decision making"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 background-overlay" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex justify-center">
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Welcome to Decidifi—Your Decision-Making{" "}
              <span className="text-white">Companion</span>
            </h1>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-10 gap-12 items-center">
            <div className="md:col-span-7">
              <p className="text-lg md:text-xl text-muted-foreground mb-6">
                Sometimes making the right decision feels overwhelming. That's why Decidifi is here to guide you through the process with structured, customizable scorecards that make even the most complex decisions manageable.
              </p>
              <p className="text-base text-muted-foreground mb-8">
                Whether you're deciding on a career move, a major purchase, or an organizational strategy, Decidifi's scorecards help simplify your options, weigh important factors, and bring clarity to your choices.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild data-testid="button-start-trial">
                  <a href="/api/login">Get Started</a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="https://decidifi.com" target="_blank" rel="noopener noreferrer">
                    Learn More
                  </a>
                </Button>
              </div>
            </div>
            <div className="md:col-span-3 flex justify-center">
              <img src={contentImage} alt="Decision making gears" className="w-full h-auto rounded-lg shadow-lg max-h-80 object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Plan</h2>
            <p className="text-lg text-muted-foreground">
              Start your journey toward clearer, more confident decision-making
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="hover-elevate transition-all">
              <CardContent className="pt-6">
                <h3 className="text-2xl font-bold mb-2">48-Hour Trial</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">Free</span>
                  <span className="text-muted-foreground">/no credit card</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Full platform access</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>All 250+ scorecards</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>48-hour no-obligation trial</span>
                  </li>
                </ul>
                <Button className="w-full" variant="outline" asChild>
                  <a href="/api/login">Start Trial</a>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="pt-6">
                <h3 className="text-2xl font-bold mb-2">Subscription Plans</h3>
                <div className="space-y-4 mb-6">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">Single Scorecard</h4>
                        <p className="text-sm text-muted-foreground">One topic access</p>
                      </div>
                      <span className="font-bold">$9.99/yr</span>
                    </div>
                  </div>
                  <div className="border-2 border-primary rounded-lg p-4 bg-primary/5 relative">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-0.5 rounded-full text-xs font-medium">
                      Best Value
                    </div>
                    <h4 className="font-semibold">Unlimited Access</h4>
                    <p className="text-sm text-muted-foreground mb-2">All 250+ scorecards</p>
                    <span className="font-bold text-lg">$49.99/yr</span>
                  </div>
                </div>
                <Button className="w-full" asChild>
                  <a href="/api/login">Choose Plan</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">D</span>
                </div>
                <span className="font-semibold">Decidifi</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your decision-making companion.
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <a href="https://decidifi.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                About
              </a>
              <a href="/api/login" className="text-muted-foreground hover:text-foreground transition-colors">
                Sign In
              </a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>Copyright © 2024-2025 Decidifi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
