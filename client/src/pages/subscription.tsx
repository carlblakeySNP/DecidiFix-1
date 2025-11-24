import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard } from "lucide-react";
import type { Subscription, ScorecardLibrary } from "@shared/schema";

export default function SubscriptionPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: subscription } = useQuery<Subscription>({
    queryKey: ["/api/subscription/current"],
    enabled: isAuthenticated,
  });

  const { data: library = [] } = useQuery<ScorecardLibrary[]>({
    queryKey: ["/api/scorecard-library"],
    enabled: isAuthenticated,
  });

  const checkoutMutation = useMutation({
    mutationFn: async (data: { type: string; scorecardLibraryId?: number }) => {
      const response = await apiRequest("POST", "/api/subscription/checkout", data);
      return response;
    },
    onSuccess: (data: { url: string }) => {
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) {
    return null;
  }

  const isActive = subscription && subscription.status === 'active';
  const isTrial = subscription?.type === 'trial';
  const isUnlimited = subscription?.type === 'unlimited';

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
        <p className="text-muted-foreground">
          Manage your Decidifi subscription and billing
        </p>
      </div>

      {/* Current Subscription Status */}
      {isActive && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle>Current Subscription</CardTitle>
                <CardDescription>Your active subscription plan</CardDescription>
              </div>
              <Badge variant="default" className="capitalize" data-testid="badge-subscription-status">
                {subscription.type} • Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-muted-foreground">
              <CreditCard className="w-4 h-4" />
              <span>
                {isTrial && "Free Trial"}
                {subscription.type === 'single' && "Single Scorecard Access"}
                {isUnlimited && "Unlimited Access"}
              </span>
              {subscription.expiresAt && (
                <>
                  <span>•</span>
                  <span>Expires {new Date(subscription.expiresAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Options */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          {isActive ? "Upgrade or Change Plan" : "Subscribe to Decidifi"}
        </h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl">
          {/* Single Scorecard */}
          <Card className="hover-elevate transition-all">
            <CardHeader>
              <CardTitle className="text-2xl">Single Scorecard</CardTitle>
              <div className="mt-2">
                <span className="text-4xl font-bold">$9.99</span>
                <span className="text-muted-foreground">/year</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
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
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Multi-contributor support</span>
                </li>
              </ul>

              {library.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Select a scorecard:</p>
                  <select
                    className="w-full p-2 border rounded-md"
                    id="single-scorecard-select"
                    data-testid="select-single-scorecard"
                  >
                    <option value="">Choose a scorecard...</option>
                    {library.slice(0, 10).map(item => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                className="w-full"
                variant="outline"
                disabled={checkoutMutation.isPending}
                onClick={() => {
                  const select = document.getElementById('single-scorecard-select') as HTMLSelectElement;
                  const scorecardId = select?.value;
                  if (!scorecardId) {
                    toast({
                      title: "Select a scorecard",
                      description: "Please choose a scorecard from the list",
                      variant: "destructive",
                    });
                    return;
                  }
                  checkoutMutation.mutate({
                    type: 'single',
                    scorecardLibraryId: parseInt(scorecardId),
                  });
                }}
                data-testid="button-subscribe-single"
              >
                Subscribe to Single
              </Button>
            </CardContent>
          </Card>

          {/* Unlimited Access */}
          <Card className="hover-elevate transition-all border-primary relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
              Best Value
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">Unlimited Access</CardTitle>
              <div className="mt-2">
                <span className="text-4xl font-bold">$49.99</span>
                <span className="text-muted-foreground">/year</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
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
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Multi-contributor support</span>
                </li>
              </ul>

              <Button
                className="w-full"
                disabled={checkoutMutation.isPending || isUnlimited}
                onClick={() => checkoutMutation.mutate({ type: 'unlimited' })}
                data-testid="button-subscribe-unlimited"
              >
                {isUnlimited ? 'Current Plan' : 'Subscribe to Unlimited'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Trial Info */}
      {!isActive && (
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle>Start with a Free Trial</CardTitle>
            <CardDescription>
              Get 48 hours of full access to explore Decidifi - no credit card required
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
