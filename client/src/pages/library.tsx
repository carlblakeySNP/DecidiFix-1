import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Heart, Briefcase, Compass, Plus } from "lucide-react";
import { useLocation } from "wouter";
import type { ScorecardLibrary, Subscription } from "@shared/schema";

const categoryIcons = {
  personal: Heart,
  professional: Briefcase,
  life: Compass,
};

export default function Library() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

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

  const { data: library = [] } = useQuery<ScorecardLibrary[]>({
    queryKey: ["/api/scorecard-library"],
    enabled: isAuthenticated,
  });

  const { data: subscription } = useQuery<Subscription>({
    queryKey: ["/api/subscription/current"],
    enabled: isAuthenticated,
  });

  const createScorecardMutation = useMutation({
    mutationFn: async (libraryId: number) => {
      return await apiRequest("POST", "/api/scorecards", { scorecardLibraryId: libraryId });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards"] });
      setLocation(`/scorecard/${data.id}`);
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

  const filteredLibrary = library.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.subcategory.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const personalItems = filteredLibrary.filter(item => item.category === 'personal');
  const professionalItems = filteredLibrary.filter(item => item.category === 'professional');
  const lifeItems = filteredLibrary.filter(item => item.category === 'life');

  const hasAccess = (item: ScorecardLibrary) => {
    if (!subscription || subscription.status !== 'active') return false;
    if (subscription.type === 'unlimited') return true;
    if (subscription.type === 'single' && subscription.scorecardLibraryId === item.id) return true;
    return false;
  };

  const LibraryCard = ({ item }: { item: ScorecardLibrary }) => {
    const access = hasAccess(item);
    const CategoryIcon = categoryIcons[item.category as keyof typeof categoryIcons];

    return (
      <Card className="hover-elevate active-elevate-2 transition-all" data-testid={`card-library-${item.id}`}>
        <CardHeader>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
              <CategoryIcon className="w-5 h-5 text-primary" />
            </div>
            <Badge variant="outline" className="capitalize">
              {item.type.replace('-', ' ')}
            </Badge>
          </div>
          <CardTitle className="text-lg">{item.title}</CardTitle>
          <CardDescription className="line-clamp-2">{item.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground capitalize">{item.subcategory}</span>
            <Button
              size="sm"
              disabled={!access || createScorecardMutation.isPending}
              onClick={() => createScorecardMutation.mutate(item.id)}
              data-testid={`button-use-${item.id}`}
            >
              {access ? 'Use This' : 'Subscribe'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Scorecard Library</h1>
        <p className="text-muted-foreground">
          Browse 250+ decision scorecards across Personal, Professional, and Life categories
        </p>
      </div>

      {(!subscription || subscription.status !== 'active') && (
        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <CardTitle>Unlock Full Access</CardTitle>
            <CardDescription>
              Subscribe to start using scorecards and make better decisions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <a href="/subscription">View Subscription Options</a>
            </Button>
          </CardContent>
        </Card>
      )}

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
        <TabsList className="grid w-full max-w-lg grid-cols-4">
          <TabsTrigger value="all">All ({filteredLibrary.length})</TabsTrigger>
          <TabsTrigger value="personal">Personal ({personalItems.length})</TabsTrigger>
          <TabsTrigger value="professional">Professional ({professionalItems.length})</TabsTrigger>
          <TabsTrigger value="life">Life ({lifeItems.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredLibrary.map(item => (
              <LibraryCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="personal" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {personalItems.map(item => (
              <LibraryCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="professional" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {professionalItems.map(item => (
              <LibraryCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="life" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {lifeItems.map(item => (
              <LibraryCard key={item.id} item={item} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
