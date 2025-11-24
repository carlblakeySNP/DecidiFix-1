import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, CheckCircle2, Clock } from "lucide-react";
import { Link } from "wouter";
import type { Scorecard, Subscription } from "@shared/schema";

export default function Dashboard() {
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

  const { data: scorecards = [] } = useQuery<Scorecard[]>({
    queryKey: ["/api/scorecards"],
    enabled: isAuthenticated,
  });

  const { data: subscription } = useQuery<Subscription>({
    queryKey: ["/api/subscription/current"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return null;
  }

  const recentScorecards = scorecards.slice(0, 5);
  const completedCount = scorecards.filter(s => s.status === 'completed').length;
  const inProgressCount = scorecards.filter(s => s.status === 'in-progress').length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your decision-making progress.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scorecards</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-scorecards">{scorecards.length}</div>
            <p className="text-xs text-muted-foreground">All-time decisions tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-completed">{completedCount}</div>
            <p className="text-xs text-muted-foreground">Decisions finalized</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-in-progress">{inProgressCount}</div>
            <p className="text-xs text-muted-foreground">Currently working on</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize" data-testid="stat-subscription">
              {subscription?.type || 'None'}
            </div>
            <p className="text-xs text-muted-foreground">
              {subscription?.status === 'active' ? 'Active' : 'Inactive'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with your next decision</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild data-testid="button-create-scorecard">
            <Link href="/library">
              <a className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Create New Scorecard
              </a>
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/library">
              <a>Browse Library</a>
            </Link>
          </Button>
          {(!subscription || subscription.status !== 'active') && (
            <Button variant="outline" asChild>
              <Link href="/subscription">
                <a>Manage Subscription</a>
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Recent Scorecards */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Scorecards</CardTitle>
          <CardDescription>
            {scorecards.length > 0 ? 'Continue where you left off' : 'No scorecards yet'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentScorecards.length > 0 ? (
            <div className="space-y-3">
              {recentScorecards.map((scorecard) => (
                <Link key={scorecard.id} href={`/scorecard/${scorecard.id}`}>
                  <a
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate active-elevate-2 transition-all"
                    data-testid={`scorecard-item-${scorecard.id}`}
                  >
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">{scorecard.title}</h4>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="capitalize">{scorecard.type.replace('-', ' ')}</span>
                        <span>•</span>
                        <span className="capitalize">{scorecard.status}</span>
                        <span>•</span>
                        <span>Step {scorecard.currentStep} of 6</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">Continue</Button>
                  </a>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                You haven't created any scorecards yet.
              </p>
              <Button asChild>
                <Link href="/library">
                  <a>Browse Scorecard Library</a>
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
