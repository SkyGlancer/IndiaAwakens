import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ArrowUp, ArrowDown, MessageCircle, MapPin, Clock, User, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Issue, Comment } from "@shared/schema";

export default function IssueDetails() {
  const [, params] = useRoute("/issue/:id");
  const [comment, setComment] = useState("");
  const [userVote, setUserVote] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: issue, isLoading } = useQuery<Issue>({
    queryKey: ["/api/issues", params?.id],
    enabled: !!params?.id,
  });

  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ["/api/issues", params?.id, "comments"],
    enabled: !!params?.id,
  });

  const voteMutation = useMutation({
    mutationFn: async ({ voteType }: { voteType: string }) => {
      if (!params?.id) throw new Error("No issue ID");
      return apiRequest("POST", `/api/issues/${params.id}/vote`, {
        voteType,
        userId: "anonymous" // In real app, get from auth context
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues", params?.id] });
      toast({
        title: "Vote recorded",
        description: "Your vote has been recorded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record vote",
        variant: "destructive",
      });
    }
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!params?.id) throw new Error("No issue ID");
      return apiRequest("POST", `/api/issues/${params.id}/comments`, {
        content,
        userId: "anonymous", // In real app, get from auth context
        locationWeight: 2 // Higher weight for local users
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues", params?.id, "comments"] });
      setComment("");
      toast({
        title: "Comment added",
        description: "Your comment has been posted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to post comment",
        variant: "destructive",
      });
    }
  });

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      if (!params?.id) throw new Error("No issue ID");
      return apiRequest("PATCH", `/api/issues/${params.id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues", params?.id] });
      toast({
        title: "Issue updated",
        description: "Issue status has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Failed to update issue",
        variant: "destructive",
      });
    }
  });

  const handleVote = (voteType: string) => {
    if (userVote === voteType) {
      // Remove vote if clicking same button
      setUserVote(null);
    } else {
      setUserVote(voteType);
    }
    voteMutation.mutate({ voteType });
  };

  const handleComment = () => {
    if (comment.trim()) {
      commentMutation.mutate(comment);
    }
  };

  const handleCloseIssue = () => {
    statusMutation.mutate("closed");
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "high": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getCategoryColor = (category: string) => {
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
    return colors[category] || "bg-gray-500";
  };

  const formatTimeAgo = (date: Date | string) => {
    const now = new Date();
    const issueDate = new Date(date);
    const diffMs = now.getTime() - issueDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded mb-4 w-3/4"></div>
            <div className="h-64 bg-gray-300 rounded mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-5/6"></div>
              <div className="h-4 bg-gray-300 rounded w-4/6"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Issue Not Found</h2>
              <p className="text-gray-600">The issue you're looking for doesn't exist or has been removed.</p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Issue Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`${getPriorityColor(issue.priority || 'medium')} text-white`}>
                    {(issue.priority || 'medium')?.charAt(0).toUpperCase() + (issue.priority || 'medium')?.slice(1)} Priority
                  </Badge>
                  <Badge className={`${getCategoryColor(issue.category)} text-white`}>
                    {issue.category.charAt(0).toUpperCase() + issue.category.slice(1)}
                  </Badge>
                  <Badge variant={issue.status === "closed" ? "secondary" : "default"}>
                    {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
                  </Badge>
                </div>
                <CardTitle className="text-2xl mb-4" data-testid="text-issue-title">
                  {issue.title}
                </CardTitle>
                <div className="flex items-center text-sm text-gray-500 space-x-4">
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span data-testid="text-issue-location">{issue.location.exactAddress}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span data-testid="text-issue-time">{formatTimeAgo(issue.createdAt!)}</span>
                  </div>
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    <span>Anonymous</span>
                  </div>
                </div>
              </div>
              {issue.status === "open" && (
                <Button
                  variant="outline"
                  onClick={handleCloseIssue}
                  disabled={statusMutation.isPending}
                  data-testid="button-close-issue"
                >
                  <X className="w-4 h-4 mr-2" />
                  Close Issue
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Issue Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Description */}
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed" data-testid="text-issue-description">
                  {issue.description}
                </p>
              </CardContent>
            </Card>

            {/* Attachments */}
            {issue.attachments && issue.attachments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Attachments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {issue.attachments.map((attachment, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <img
                          src={attachment}
                          alt={`Attachment ${index + 1}`}
                          className="w-full h-32 object-cover cursor-pointer hover:opacity-75 transition"
                          onClick={() => window.open(attachment, '_blank')}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle>Discussion ({comments.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Comment */}
                <div className="space-y-3">
                  <Textarea
                    placeholder="Add your comment or suggestion..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    data-testid="textarea-comment"
                  />
                  <Button 
                    onClick={handleComment}
                    disabled={!comment.trim() || commentMutation.isPending}
                    data-testid="button-post-comment"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {commentMutation.isPending ? "Posting..." : "Post Comment"}
                  </Button>
                </div>

                {/* Comments List */}
                {comments.length > 0 ? (
                  <div className="space-y-4 border-t pt-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center text-sm text-gray-500">
                            <User className="w-4 h-4 mr-1" />
                            <span>Anonymous</span>
                            {comment.locationWeight && comment.locationWeight > 1 && (
                              <Badge variant="secondary" className="ml-2 text-xs">
                                Local Resident
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {formatTimeAgo(comment.createdAt!)}
                          </span>
                        </div>
                        <p className="text-gray-700" data-testid={`text-comment-${comment.id}`}>
                          {comment.content}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500 border-t">
                    <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No comments yet. Be the first to share your thoughts!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Voting */}
            <Card>
              <CardHeader>
                <CardTitle>Community Voting</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center space-x-8">
                  <Button
                    variant={userVote === "upvote" ? "default" : "outline"}
                    onClick={() => handleVote("upvote")}
                    disabled={voteMutation.isPending}
                    className="flex flex-col items-center space-y-1 h-auto py-3"
                    data-testid="button-upvote"
                  >
                    <ArrowUp className="w-6 h-6" />
                    <span className="font-bold" data-testid="text-upvotes">{issue.upvotes || 0}</span>
                    <span className="text-xs">Upvotes</span>
                  </Button>
                  
                  <Button
                    variant={userVote === "downvote" ? "default" : "outline"}
                    onClick={() => handleVote("downvote")}
                    disabled={voteMutation.isPending}
                    className="flex flex-col items-center space-y-1 h-auto py-3"
                    data-testid="button-downvote"
                  >
                    <ArrowDown className="w-6 h-6" />
                    <span className="font-bold" data-testid="text-downvotes">{issue.downvotes || 0}</span>
                    <span className="text-xs">Downvotes</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Location Details */}
            <Card>
              <CardHeader>
                <CardTitle>Location Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div><span className="font-medium">State:</span> {issue.location.state}</div>
                <div><span className="font-medium">District:</span> {issue.location.district}</div>
                {issue.location.ward && (
                  <div><span className="font-medium">Ward:</span> {issue.location.ward}</div>
                )}
                {issue.location.panchayat && (
                  <div><span className="font-medium">Panchayat:</span> {issue.location.panchayat}</div>
                )}
                <div><span className="font-medium">Address:</span> {issue.location.exactAddress}</div>
                
                {issue.location.coordinates && (
                  <div className="pt-2 border-t">
                    <div className="font-medium mb-2">Coordinates:</div>
                    {issue.location.coordinates.startLeft && (
                      <div>Start Left: {issue.location.coordinates.startLeft}</div>
                    )}
                    {issue.location.coordinates.startRight && (
                      <div>Start Right: {issue.location.coordinates.startRight}</div>
                    )}
                    {issue.location.coordinates.endLeft && (
                      <div>End Left: {issue.location.coordinates.endLeft}</div>
                    )}
                    {issue.location.coordinates.endRight && (
                      <div>End Right: {issue.location.coordinates.endRight}</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
