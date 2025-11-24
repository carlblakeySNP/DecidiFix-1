import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle2,
  TrendingUp,
  Users,
  Clock,
  Target,
  BarChart3,
  Heart,
  Briefcase,
  Compass,
} from "lucide-react";
import heroImage from "@assets/stock_images/professional_person__be565db6.jpg";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <span className="text-primary-foreground font-bold">D</span>
              </div>
              <span className="font-semibold text-xl">Decidifi</span>
            </div>
            <Button asChild data-testid="button-signin">
              <a href="/api/login">Sign In</a>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                Simplify Complex Decisions with{" "}
                <span className="text-primary">Confidence</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8">
                Use structured scorecards to make better personal, professional, and life
                decisions. Compare options, weigh key factors, and build confidence with
                Decidifi.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild data-testid="button-start-trial">
                  <a href="/api/login">Start Free Trial</a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#how-it-works">See How It Works</a>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                48-hour free trial • No credit card required
              </p>
            </div>
            <div className="relative">
              <div className="relative rounded-lg overflow-hidden shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10" />
                <img
                  src={heroImage}
                  alt="Professional decision making"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose Decidifi?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Make better decisions with a systematic, data-driven approach
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: CheckCircle2,
                title: "Clarifies Your Choices",
                description: "Easily compare options side-by-side with structured evaluation",
              },
              {
                icon: Target,
                title: "Weighs Key Factors",
                description: "Focus on what matters most with customizable criteria weights",
              },
              {
                icon: BarChart3,
                title: "Minimizes Bias",
                description: "Make objective, data-driven decisions with quantitative scoring",
              },
              {
                icon: TrendingUp,
                title: "Builds Confidence",
                description: "Trust your choices with a clear, documented framework",
              },
              {
                icon: Clock,
                title: "Saves Time",
                description: "Speed up decision-making without sacrificing quality",
              },
              {
                icon: Users,
                title: "Supports Groups",
                description: "Include multiple decision-makers with weighted contributions",
              },
            ].map((feature, index) => (
              <Card key={index} className="hover-elevate transition-all">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How Decidifi Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A simple, step-by-step process for better decisions
            </p>
          </div>
          <div className="max-w-3xl mx-auto space-y-8">
            {[
              { step: 1, title: "Choose Your Decision", desc: "Select from 250+ topics or create your own" },
              { step: 2, title: "Add Decision Makers", desc: "Include contributors with weighted input" },
              { step: 3, title: "Prioritize Criteria", desc: "Assign weights to what matters most" },
              { step: 4, title: "Rate Your Options", desc: "Evaluate each choice on an 11-point scale" },
              { step: 5, title: "Review Results", desc: "Compare scores and make your decision" },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-1">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Decision Categories */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Decision Categories</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              250+ scorecards across Personal, Professional, and Life decisions
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Heart,
                category: "Personal",
                examples: "Family, Relationships, Health & Wellness, Geography",
                color: "text-pink-600",
              },
              {
                icon: Briefcase,
                category: "Professional",
                examples: "Career, Workplace, Advisory, Education",
                color: "text-blue-600",
              },
              {
                icon: Compass,
                category: "Life",
                examples: "Community, Real Estate, Purchasing, Miscellaneous",
                color: "text-purple-600",
              },
            ].map((cat) => (
              <Card key={cat.category} className="hover-elevate transition-all">
                <CardContent className="pt-6 text-center">
                  <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4 border-2">
                    <cat.icon className={`w-8 h-8 ${cat.color}`} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{cat.category}</h3>
                  <p className="text-sm text-muted-foreground">{cat.examples}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Affordable Pricing</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that works for you
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="hover-elevate transition-all">
              <CardContent className="pt-6">
                <h3 className="text-2xl font-bold mb-2">Single Scorecard</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">$9.99</span>
                  <span className="text-muted-foreground">/year</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Access to one specific scorecard topic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Quick-View and In-Depth versions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Save and revisit your scorecard</span>
                  </li>
                </ul>
                <Button className="w-full" variant="outline" asChild>
                  <a href="/api/login">Get Started</a>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all border-primary relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                Best Value
              </div>
              <CardContent className="pt-6">
                <h3 className="text-2xl font-bold mb-2">Unlimited Access</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">$49.99</span>
                  <span className="text-muted-foreground">/year</span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Access to all 250+ scorecard topics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Quick-View and In-Depth versions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Create custom buildable scorecards</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Unlimited scorecard creation</span>
                  </li>
                </ul>
                <Button className="w-full" asChild>
                  <a href="/api/login">Get Started</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>What's included in the free trial?</AccordionTrigger>
                <AccordionContent>
                  The 48-hour free trial gives you full access to explore the platform, create
                  scorecards, and experience how Decidifi works. No credit card required.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>
                  What's the difference between Quick-View and In-Depth scorecards?
                </AccordionTrigger>
                <AccordionContent>
                  Quick-View scorecards offer a simplified look at 12 key decision criteria, while
                  In-Depth scorecards break those criteria into detailed sub-categories for
                  comprehensive evaluation.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>Can I create my own custom scorecards?</AccordionTrigger>
                <AccordionContent>
                  Yes! With an Unlimited Access subscription, you can use our Buildable Scorecard
                  tool to create custom scorecards tailored to your specific needs.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger>How does group decision-making work?</AccordionTrigger>
                <AccordionContent>
                  You can add multiple decision-makers to any scorecard and assign weighted
                  contributions (e.g., 75% for one person, 25% for another). The system
                  calculates weighted scores across all contributors.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-5">
                <AccordionTrigger>Can I cancel my subscription?</AccordionTrigger>
                <AccordionContent>
                  Yes, you can cancel auto-renewal at any time from your account settings. You'll
                  maintain access until the end of your current subscription period.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">D</span>
                </div>
                <span className="font-semibold text-lg">Decidifi</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Simplify complex decisions with confidence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a></li>
                <li><a href="/api/login" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="/api/login" className="hover:text-foreground transition-colors">Scorecard Library</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Giving Back</h4>
              <p className="text-sm text-muted-foreground">
                20% of net revenue supports Harbor Point Outreach, providing food distribution,
                housing assistance, and youth programs.
              </p>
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
