import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import MapInterface from "@/components/map-interface";
import CategoryCard from "@/components/category-card";
import IssueCard from "@/components/issue-card";
import AdminBreadcrumb from "@/components/admin-breadcrumb";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, List, Grid3X3 } from "lucide-react";
import { Link } from "wouter";
import type { Issue } from "@shared/schema";

const categories = [
  {
    id: "infrastructure",
    name: "Infrastructure",
    icon: "road",
    color: "saffron",
    description: "Roads, bridges, public transport",
    issueCount: 8
  },
  {
    id: "health", 
    name: "Health",
    icon: "heartbeat",
    color: "red-500",
    description: "Hospitals, clinics, sanitation",
    issueCount: 5
  },
  {
    id: "education",
    name: "Education", 
    icon: "graduation-cap",
    color: "blue-500",
    description: "Schools, libraries, facilities",
    issueCount: 3
  },
  {
    id: "water",
    name: "Water",
    icon: "tint",
    color: "cyan-500",
    description: "Supply, drainage, flooding", 
    issueCount: 6
  },
  {
    id: "power",
    name: "Power",
    icon: "bolt", 
    color: "yellow-500",
    description: "Electricity, street lights",
    issueCount: 4
  },
  {
    id: "environment",
    name: "Environment",
    icon: "leaf",
    color: "india-green",
    description: "Pollution, waste management",
    issueCount: 7
  },
  {
    id: "safety",
    name: "Safety",
    icon: "shield-alt",
    color: "purple-500", 
    description: "Police, fire, emergency",
    issueCount: 2
  },
  {
    id: "housing",
    name: "Housing",
    icon: "building",
    color: "indigo-500",
    description: "Development, planning",
    issueCount: 3
  }
];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("recent");
  const [viewMode, setViewMode] = useState<string>("list");
  const [currentLocation, setCurrentLocation] = useState({
    state: "Maharashtra",
    district: "Mumbai", 
    ward: "Ward 12",
    panchayat: "Bandra East"
  });

  const { data: issues, isLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues", selectedCategory, currentLocation.state, currentLocation.district, currentLocation.ward, currentLocation.panchayat],
  });

  const { data: adminLevels } = useQuery({
    queryKey: ["/api/administrative-levels"],
  });

  const filteredIssues = issues || [];
  const activeIssues = filteredIssues.filter(issue => issue.status === "open").length;
  const resolvedIssues = filteredIssues.filter(issue => issue.status === "closed").length;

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section with Map */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <AdminBreadcrumb 
            currentLocation={currentLocation}
            onLocationChange={setCurrentLocation}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            {/* Map Section */}
            <div className="lg:col-span-2">
              <MapInterface 
                issues={filteredIssues}
                currentLocation={currentLocation}
                onLocationChange={setCurrentLocation}
              />
            </div>

            {/* Quick Actions Panel */}
            <div className="space-y-6">
              {/* Submit New Issue */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    <Plus className="inline w-5 h-5 text-saffron mr-2" />
                    Report an Issue
                  </h3>
                  <Link href="/submit">
                    <Button 
                      className="w-full bg-saffron hover:bg-orange-600"
                      data-testid="button-submit-issue"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Submit New Issue
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Current Location Info */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    <i className="fas fa-map-marker-alt text-india-green mr-2"></i>
                    Your Location
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">State:</span> {currentLocation.state}</div>
                    <div><span className="font-medium">District:</span> {currentLocation.district}</div>
                    <div><span className="font-medium">Ward:</span> {currentLocation.ward}</div>
                    <div><span className="font-medium">Panchayat:</span> {currentLocation.panchayat}</div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Area Statistics</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-saffron" data-testid="text-active-issues">{activeIssues}</div>
                      <div className="text-sm text-gray-600">Active Issues</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-india-green" data-testid="text-resolved-issues">{resolvedIssues}</div>
                      <div className="text-sm text-gray-600">Resolved</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Issue Categories Section */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Browse Issues by Category</h2>
            <p className="text-lg text-gray-600">Select a ministry category to explore related issues in your area</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isSelected={selectedCategory === category.id}
                onClick={() => setSelectedCategory(selectedCategory === category.id ? "" : category.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Issues Section */}
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Recent Issues in Your Area</h2>
              <p className="text-gray-600">Issues reported in {currentLocation.panchayat}, {currentLocation.ward}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Sort by: Most Recent</SelectItem>
                  <SelectItem value="votes">Sort by: Most Voted</SelectItem>
                  <SelectItem value="status">Sort by: Status</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex border rounded-lg overflow-hidden bg-white">
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  data-testid="button-list-view"
                >
                  <List className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  data-testid="button-grid-view"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="w-full h-48 bg-gray-300"></div>
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIssues.map((issue) => (
                <IssueCard 
                  key={issue.id} 
                  issue={issue} 
                  timeAgo={formatTimeAgo(issue.createdAt!)}
                />
              ))}
            </div>
          )}

          {filteredIssues.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No issues found</h3>
              <p className="text-gray-600 mb-4">
                {selectedCategory 
                  ? `No issues found in the ${categories.find(c => c.id === selectedCategory)?.name} category.`
                  : "No issues have been reported in this area yet."
                }
              </p>
              <Link href="/submit">
                <Button className="bg-saffron hover:bg-orange-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Submit First Issue
                </Button>
              </Link>
            </div>
          )}

          {filteredIssues.length > 0 && (
            <div className="text-center mt-8">
              <Button variant="outline" size="lg">
                <Plus className="w-4 h-4 mr-2" />
                Load More Issues
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <Link href="/submit">
        <Button
          className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-xl bg-saffron hover:bg-orange-600 hover:scale-110 transition-transform"
          data-testid="button-floating-submit"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </Link>

      <Footer />
    </div>
  );
}
