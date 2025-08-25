import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Plus, Minus, Crosshair } from "lucide-react";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useToast } from "@/hooks/use-toast";
import type { Issue } from "@shared/schema";

interface MapInterfaceProps {
  issues: Issue[];
  currentLocation: {
    state: string;
    district: string;
    ward: string;
    panchayat: string;
  };
  onLocationChange: (location: any) => void;
}

export default function MapInterface({ issues, currentLocation, onLocationChange }: MapInterfaceProps) {
  const { getCurrentPosition } = useGeolocation();
  const { toast } = useToast();

  const handleLocateMe = async () => {
    try {
      const position = await getCurrentPosition();
      toast({
        title: "Location found",
        description: `Located at ${position.coords.latitude}, ${position.coords.longitude}`,
      });
      // In a real app, you would use reverse geocoding to determine the administrative division
    } catch (error: any) {
      toast({
        title: "Location access denied",
        description: error.message || "Please enable location access in your browser settings.",
        variant: "destructive",
      });
    }
  };

  const getIssueMarkerColor = (issue: Issue) => {
    switch (issue.category) {
      case "infrastructure": return "bg-red-500";
      case "water": return "bg-cyan-500";
      case "power": return "bg-yellow-500";
      case "health": return "bg-red-400";
      case "environment": return "bg-green-500";
      case "safety": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <Card>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Interactive Administrative Map</h2>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLocateMe}
              className="bg-india-green text-white hover:bg-green-700"
              data-testid="button-locate-me"
            >
              <Crosshair className="w-4 h-4 mr-1" />
              Locate Me
            </Button>
            <div className="flex border rounded-lg overflow-hidden">
              <Button variant="ghost" size="sm" data-testid="button-zoom-in">
                <Plus className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-zoom-out">
                <Minus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative h-96 bg-gradient-to-br from-blue-50 to-indigo-100 overflow-hidden">
        {/* Map Background - In a real app, this would be a proper map component */}
        <div className="absolute inset-0 bg-cover bg-center opacity-80">
          <img 
            src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
            alt="Interactive map of India showing administrative divisions"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Map Info Overlay */}
        <div className="absolute top-4 left-4 bg-white rounded-lg p-3 shadow-lg">
          <div className="text-sm font-medium text-gray-700 mb-2">Current Zoom Level</div>
          <div className="text-lg font-bold text-navy">State Level</div>
          <div className="text-sm text-gray-500">{currentLocation.state}</div>
        </div>

        {/* Issue Markers */}
        {issues.slice(0, 6).map((issue, index) => {
          // Mock positions for demonstration
          const positions = [
            { top: 20, left: 32 },
            { top: 40, left: 56 },
            { top: 60, left: 40 },
            { top: 30, left: 70 },
            { top: 50, left: 25 },
            { top: 35, left: 80 }
          ];
          const position = positions[index] || { top: 45, left: 50 };

          return (
            <div
              key={issue.id}
              className={`absolute w-4 h-4 ${getIssueMarkerColor(issue)} rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-125 transition-transform`}
              style={{ 
                top: `${position.top}%`, 
                left: `${position.left}%` 
              }}
              title={`${issue.title} - ${issue.upvotes || 0} votes`}
              data-testid={`marker-issue-${issue.id}`}
            />
          );
        })}

        {/* Map Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg p-3 shadow-lg">
          <div className="text-sm font-medium text-gray-700 mb-2">Issue Types</div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              <span>Infrastructure</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-cyan-500 rounded-full mr-2"></div>
              <span>Water</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
              <span>Power</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
