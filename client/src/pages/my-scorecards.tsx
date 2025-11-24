import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus } from "lucide-react";
import { Link } from "wouter";
import type { Scorecard } from "@shared/schema";
import { useState } from "react";

export default function MyScorecards() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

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

  if (isLoading || !isAuthenticated) {
    return null;
  }

  const filteredScorecards = scorecards.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const draftScorecards = filteredScorecards.filter(s => s.status === 'draft');
  const inProgressScorecards = filteredScorecards.filter(s => s.status === 'in-progress');
  const completedScorecards = filteredScorecards.filter(s => s.status === 'completed');

  const ScorecardCard = ({ scorecard }: { scorecard: Scorecard }) => (
    <Link href={`/scorecard/${scorecard.id}`}>
      <a>
        <Card className="hover-elevate active-elevate-2 transition-all" data-testid={`card-scorecard-${scorecard.id}`}>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{scorecard.title}</h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {scorecard.type.replace('-', ' ')}
                </p>
              </div>
              <Badge variant={scorecard.status === 'completed' ? 'default' : 'secondary'}>
                {scorecard.status === 'completed' ? 'Completed' :
                 scorecard.status === 'in-progress' ? 'In Progress' : 'Draft'}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Step {scorecard.currentStep} of 6</span>
              <span>{new Date(scorecard.createdAt!).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>
      </a>
    </Link>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Scorecards</h1>
          <p className="text-muted-foreground">
            View and manage all your decision scorecards
          </p>
        </div>
        <Button asChild data-testid="button-create-new">
          <Link href="/library">
            <a className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create New
            </a>
          </Link>
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search scorecards..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search"
        />
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-4">
          <TabsTrigger value="all">All ({filteredScorecards.length})</TabsTrigger>
          <TabsTrigger value="draft">Draft ({draftScorecards.length})</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({inProgressScorecards.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedScorecards.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {filteredScorecards.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredScorecards.map(scorecard => (
                <ScorecardCard key={scorecard.id} scorecard={scorecard} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </TabsContent>

        <TabsContent value="draft" className="mt-6">
          {draftScorecards.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {draftScorecards.map(scorecard => (
                <ScorecardCard key={scorecard.id} scorecard={scorecard} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </TabsContent>

        <TabsContent value="progress" className="mt-6">
          {inProgressScorecards.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {inProgressScorecards.map(scorecard => (
                <ScorecardCard key={scorecard.id} scorecard={scorecard} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {completedScorecards.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedScorecards.map(scorecard => (
                <ScorecardCard key={scorecard.id} scorecard={scorecard} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12 border-2 border-dashed rounded-lg">
      <p className="text-muted-foreground mb-4">No scorecards found</p>
      <Button asChild variant="outline">
        <Link href="/library">
          <a>Browse Library</a>
        </Link>
      </Button>
    </div>
  );
}
