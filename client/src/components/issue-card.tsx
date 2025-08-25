import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, MessageCircle, MapPin, Clock, ExternalLink } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Issue } from "@shared/schema";

interface IssueCardProps {
  issue: Issue;
  timeAgo: string;
}

export default function IssueCard({ issue, timeAgo }: IssueCardProps) {
  const [userVote, setUserVote] = useState<string | null>(null);
  const { toast } = useToast();

  const voteMutation = useMutation({
    mutationFn: async ({ voteType }: { voteType: string }) => {
      return apiRequest("POST", `/api/issues/${issue.id}/vote`, {
        voteType,
        userId: "anonymous"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record vote",
        variant: "destructive",
      });
    }
  });

  const handleVote = (voteType: string) => {
    if (userVote === voteType) {
      setUserVote(null);
    } else {
      setUserVote(voteType);
    }
    voteMutation.mutate({ voteType });
  };

  const getPriorityColor = () => {
    switch (issue.priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getCategoryColor = () => {
    const colors: Record<string, string> = {
      infrastructure: "bg-saffron",
      health: "bg-red-500",
      education: "bg-blue-500",
      water: "bg-cyan-500",
      power: "bg-yellow-500",
      environment: "bg-india-green",
      safety: "bg-purple-500",
      housing: "bg-indigo-500"
    };
    return colors[issue.category] || "bg-gray-500";
  };

  // Mock image for demonstration - in real app would use actual attachments
  const getIssueImage = () => {
    const imageMap: Record<string, string> = {
      infrastructure: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      water: "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      power: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      health: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      environment: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
    };
    return imageMap[issue.category] || imageMap.infrastructure;
  };

  return (
    <Card 
      className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      data-testid={`card-issue-${issue.id}`}
    >
      <div className="relative">
        <img 
          src={getIssueImage()}
          alt={`${issue.category} issue`}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-3 left-3">
          <Badge className={`${getPriorityColor()} text-white text-xs`}>
            {(issue.priority || 'medium').charAt(0).toUpperCase() + (issue.priority || 'medium').slice(1)} Priority
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge className={`${getCategoryColor()} text-white text-xs`}>
            {issue.category.charAt(0).toUpperCase() + issue.category.slice(1)}
          </Badge>
        </div>
      </div>

      <CardContent className="p-6">
        <h3 
          className="font-semibold text-gray-800 mb-2 line-clamp-2"
          data-testid={`text-issue-title-${issue.id}`}
        >
          {issue.title}
        </h3>
        
        <p 
          className="text-sm text-gray-600 mb-3 line-clamp-3"
          data-testid={`text-issue-description-${issue.id}`}
        >
          {issue.description}
        </p>

        <div className="flex items-center text-xs text-gray-500 mb-4">
          <MapPin className="w-3 h-3 mr-1" />
          <span className="truncate" data-testid={`text-issue-location-${issue.id}`}>
            {issue.location.exactAddress}
          </span>
          <span className="mx-2">•</span>
          <Clock className="w-3 h-3 mr-1" />
          <span data-testid={`text-issue-time-${issue.id}`}>{timeAgo}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVote("upvote")}
              disabled={voteMutation.isPending}
              className={`flex items-center space-x-1 transition ${
                userVote === "upvote" ? "text-india-green" : "text-gray-500 hover:text-india-green"
              }`}
              data-testid={`button-upvote-${issue.id}`}
            >
              <ArrowUp className="w-4 h-4" />
              <span data-testid={`text-upvotes-${issue.id}`}>{issue.upvotes || 0}</span>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVote("downvote")}
              disabled={voteMutation.isPending}
              className={`flex items-center space-x-1 transition ${
                userVote === "downvote" ? "text-red-500" : "text-gray-500 hover:text-red-500"
              }`}
              data-testid={`button-downvote-${issue.id}`}
            >
              <ArrowDown className="w-4 h-4" />
              <span data-testid={`text-downvotes-${issue.id}`}>{issue.downvotes || 0}</span>
            </Button>
            
            <div className="flex items-center space-x-1 text-gray-500">
              <MessageCircle className="w-4 h-4" />
              <span>0</span> {/* Comments count would come from API */}
            </div>
          </div>
          
          <Link href={`/issue/${issue.id}`}>
            <Button 
              variant="outline" 
              size="sm"
              data-testid={`button-view-details-${issue.id}`}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View Details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
