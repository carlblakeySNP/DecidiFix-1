import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Plus, X, Check } from "lucide-react";
import type { Scorecard, Contributor, Criteria, Option, Rating } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function ScorecardBuilder() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, params] = useRoute("/scorecard/:id");
  const [, setLocation] = useLocation();
  const scorecardId = params?.id ? parseInt(params.id) : null;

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

  const { data: scorecard } = useQuery<Scorecard>({
    queryKey: ["/api/scorecards", scorecardId],
    enabled: isAuthenticated && !!scorecardId,
  });

  const { data: contributors = [] } = useQuery<Contributor[]>({
    queryKey: ["/api/scorecards", scorecardId, "contributors"],
    enabled: isAuthenticated && !!scorecardId,
  });

  const { data: criteria = [] } = useQuery<Criteria[]>({
    queryKey: ["/api/scorecards", scorecardId, "criteria"],
    enabled: isAuthenticated && !!scorecardId,
  });

  const { data: options = [] } = useQuery<Option[]>({
    queryKey: ["/api/scorecards", scorecardId, "options"],
    enabled: isAuthenticated && !!scorecardId,
  });

  const { data: ratings = [] } = useQuery<Rating[]>({
    queryKey: ["/api/scorecards", scorecardId, "ratings"],
    enabled: isAuthenticated && !!scorecardId,
  });

  if (isLoading || !isAuthenticated || !scorecard) {
    return null;
  }

  const currentStep = scorecard.currentStep || 1;
  const progress = ((currentStep - 1) / 5) * 100;

  const steps = [
    "Setup",
    "Contributors",
    "Criteria",
    "Options",
    "Rating",
    "Results",
  ];

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/my-scorecards")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Scorecards
          </Button>
          <h1 className="text-3xl font-bold mt-2">{scorecard.title}</h1>
          <p className="text-muted-foreground capitalize">
            {scorecard.type.replace('-', ' ')} Scorecard
          </p>
        </div>
        <Badge variant={scorecard.status === 'completed' ? 'default' : 'secondary'} data-testid="badge-status">
          {scorecard.status === 'completed' ? 'Completed' :
           scorecard.status === 'in-progress' ? 'In Progress' : 'Draft'}
        </Badge>
      </div>

      {/* Progress */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Step {currentStep} of 6</span>
          <span className="text-sm text-muted-foreground">{steps[currentStep - 1]}</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between mt-2">
          {steps.map((step, index) => (
            <span
              key={step}
              className={`text-xs ${index + 1 <= currentStep ? 'text-primary font-medium' : 'text-muted-foreground'}`}
            >
              {step}
            </span>
          ))}
        </div>
      </div>

      {/* Step Content */}
      {currentStep === 1 && <StepSetup scorecard={scorecard} />}
      {currentStep === 2 && <StepContributors scorecardId={scorecardId!} contributors={contributors} />}
      {currentStep === 3 && <StepCriteria scorecardId={scorecardId!} criteria={criteria} />}
      {currentStep === 4 && <StepOptions scorecardId={scorecardId!} options={options} />}
      {currentStep === 5 && (
        <StepRating
          scorecardId={scorecardId!}
          contributors={contributors}
          criteria={criteria}
          options={options}
          ratings={ratings}
        />
      )}
      {currentStep === 6 && (
        <StepResults
          scorecardId={scorecardId!}
          contributors={contributors}
          criteria={criteria}
          options={options}
          ratings={ratings}
        />
      )}
    </div>
  );
}

// Step 1: Setup
function StepSetup({ scorecard }: { scorecard: Scorecard }) {
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/scorecards/${scorecard.id}`, {
        currentStep: 2,
        status: 'in-progress',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecard.id] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Setup Your Scorecard</CardTitle>
        <CardDescription>Review your decision details before getting started</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Decision Title</Label>
          <p className="text-lg font-medium mt-1">{scorecard.title}</p>
        </div>
        <div>
          <Label>Scorecard Type</Label>
          <p className="capitalize mt-1">{scorecard.type.replace('-', ' ')}</p>
        </div>
        <div className="pt-4">
          <h3 className="font-semibold mb-2">What's Next?</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                1
              </div>
              Add decision-makers and their contribution weights
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                2
              </div>
              Define and prioritize evaluation criteria
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                3
              </div>
              Add options/candidates to compare
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                4
              </div>
              Rate each option against criteria
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium text-primary">
                5
              </div>
              Review results and make your decision
            </li>
          </ul>
        </div>
        <div className="flex justify-end pt-4">
          <Button
            onClick={() => updateMutation.mutate()}
            disabled={updateMutation.isPending}
            data-testid="button-next-step"
          >
            Get Started
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Step 2: Contributors
function StepContributors({
  scorecardId,
  contributors,
}: {
  scorecardId: number;
  contributors: Contributor[];
}) {
  const { toast } = useToast();
  const [newContributor, setNewContributor] = useState("");
  const [contributorWeights, setContributorWeights] = useState<Record<number, number>>({});

  useEffect(() => {
    const weights: Record<number, number> = {};
    contributors.forEach(c => {
      weights[c.id] = parseFloat(c.weight);
    });
    setContributorWeights(weights);
  }, [contributors]);

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      await apiRequest("POST", `/api/scorecards/${scorecardId}/contributors`, {
        name,
        weight: "0",
        order: contributors.length,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "contributors"] });
      setNewContributor("");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateWeightMutation = useMutation({
    mutationFn: async ({ id, weight }: { id: number; weight: number }) => {
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}/contributors/${id}`, {
        weight: weight.toString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "contributors"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/scorecards/${scorecardId}/contributors/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "contributors"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const nextMutation = useMutation({
    mutationFn: async () => {
      const totalWeight = Object.values(contributorWeights).reduce((a, b) => a + b, 0);
      if (Math.abs(totalWeight - 100) > 0.1) {
        throw new Error("Contributor weights must total 100%");
      }
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}`, {
        currentStep: 3,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const backMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}`, {
        currentStep: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const totalWeight = Object.values(contributorWeights).reduce((a, b) => a + b, 0);
  const isValid = contributors.length > 0 && Math.abs(totalWeight - 100) < 0.1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Decision Makers</CardTitle>
        <CardDescription>
          Include everyone involved in this decision and assign their contribution weights
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Contributor */}
        <div className="flex gap-2">
          <Input
            placeholder="Contributor name..."
            value={newContributor}
            onChange={(e) => setNewContributor(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newContributor.trim()) {
                addMutation.mutate(newContributor.trim());
              }
            }}
            data-testid="input-contributor-name"
          />
          <Button
            onClick={() => newContributor.trim() && addMutation.mutate(newContributor.trim())}
            disabled={!newContributor.trim() || addMutation.isPending}
            data-testid="button-add-contributor"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Contributors List */}
        {contributors.length > 0 && (
          <div className="space-y-4">
            {contributors.map((contributor) => (
              <div key={contributor.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{contributor.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(contributor.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-contributor-${contributor.id}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Weight (%)</Label>
                    <span className="text-sm font-medium">
                      {contributorWeights[contributor.id]?.toFixed(0) || 0}%
                    </span>
                  </div>
                  <Slider
                    value={[contributorWeights[contributor.id] || 0]}
                    onValueChange={([value]) => {
                      setContributorWeights(prev => ({ ...prev, [contributor.id]: value }));
                    }}
                    onValueCommit={([value]) => {
                      updateWeightMutation.mutate({ id: contributor.id, weight: value });
                    }}
                    max={100}
                    step={1}
                    data-testid={`slider-contributor-${contributor.id}`}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <span className="font-medium">Total Weight</span>
              <span className={`text-lg font-bold ${isValid ? 'text-primary' : 'text-destructive'}`}>
                {totalWeight.toFixed(0)}%
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            onClick={() => backMutation.mutate()}
            disabled={backMutation.isPending}
            data-testid="button-back-step"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={() => nextMutation.mutate()}
            disabled={!isValid || nextMutation.isPending}
            data-testid="button-next-step"
          >
            Next: Criteria
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Step 3: Criteria (similar pattern)
function StepCriteria({
  scorecardId,
  criteria,
}: {
  scorecardId: number;
  criteria: Criteria[];
}) {
  const { toast } = useToast();
  const [newCriteria, setNewCriteria] = useState("");
  const [criteriaWeights, setCriteriaWeights] = useState<Record<number, number>>({});

  useEffect(() => {
    const weights: Record<number, number> = {};
    criteria.forEach(c => {
      weights[c.id] = parseFloat(c.weight);
    });
    setCriteriaWeights(weights);
  }, [criteria]);

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      await apiRequest("POST", `/api/scorecards/${scorecardId}/criteria`, {
        name,
        weight: "0",
        order: criteria.length,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "criteria"] });
      setNewCriteria("");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateWeightMutation = useMutation({
    mutationFn: async ({ id, weight }: { id: number; weight: number }) => {
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}/criteria/${id}`, {
        weight: weight.toString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "criteria"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/scorecards/${scorecardId}/criteria/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId, "criteria"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const nextMutation = useMutation({
    mutationFn: async () => {
      const totalWeight = Object.values(criteriaWeights).reduce((a, b) => a + b, 0);
      if (Math.abs(totalWeight - 100) > 0.1) {
        throw new Error("Criteria weights must total 100%");
      }
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}`, {
        currentStep: 4,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const backMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/scorecards/${scorecardId}`, {
        currentStep: 2,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scorecards", scorecardId] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const totalWeight = Object.values(criteriaWeights).reduce((a, b) => a + b, 0);
  const isValid = criteria.length > 0 && Math.abs(totalWeight - 100) < 0.1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Define Evaluation Criteria</CardTitle>
        <CardDescription>
          What factors matter most for this decision? Assign weights to prioritize them.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Criteria name (e.g., Cost, Quality, Location)..."
            value={newCriteria}
            onChange={(e) => setNewCriteria(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && newCriteria.trim()) {
                addMutation.mutate(newCriteria.trim());
              }
            }}
            data-testid="input-criteria-name"
          />
          <Button
            onClick={() => newCriteria.trim() && addMutation.mutate(newCriteria.trim())}
            disabled={!newCriteria.trim() || addMutation.isPending}
            data-testid="button-add-criteria"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {criteria.length > 0 && (
          <div className="space-y-4">
            {criteria.map((criterion) => (
              <div key={criterion.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{criterion.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(criterion.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-criteria-${criterion.id}`}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Importance (%)</Label>
                    <span className="text-sm font-medium">
                      {criteriaWeights[criterion.id]?.toFixed(0) || 0}%
                    </span>
                  </div>
                  <Slider
                    value={[criteriaWeights[criterion.id] || 0]}
                    onValueChange={([value]) => {
                      setCriteriaWeights(prev => ({ ...prev, [criterion.id]: value }));
                    }}
                    onValueCommit={([value]) => {
                      updateWeightMutation.mutate({ id: criterion.id, weight: value });
                    }}
                    max={100}
                    step={1}
                    data-testid={`slider-criteria-${criterion.id}`}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <span className="font-medium">Total Weight</span>
              <span className={`text-lg font-bold ${isValid ? 'text-primary' : 'text-destructive'}`}>
                {totalWeight.toFixed(0)}%
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            onClick={() => backMutation.mutate()}
            disabled={backMutation.isPending}
            data-testid="button-back-step"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={() => nextMutation.mutate()}
            disabled={!isValid || nextMutation.isPending}
            data-testid="button-next-step"
          >
            Next: Options
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Continuing with Step 4, 5, 6 in next message due to length...
// (Options, Rating, Results steps follow similar patterns)

// Placeholder for now - full implementation needed
function StepOptions({ scorecardId, options }: { scorecardId: number; options: Option[] }) {
  return <div>Options step - implementation continues...</div>;
}

function StepRating(props: any) {
  return <div>Rating step - implementation continues...</div>;
}

function StepResults(props: any) {
  return <div>Results step - implementation continues...</div>;
}
