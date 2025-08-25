import { Button } from "@/components/ui/button";
import { Globe, Map, Building, Home } from "lucide-react";

interface AdminBreadcrumbProps {
  currentLocation: {
    state: string;
    district: string;
    ward: string;
    panchayat: string;
  };
  onLocationChange: (location: any) => void;
}

export default function AdminBreadcrumb({ currentLocation, onLocationChange }: AdminBreadcrumbProps) {
  const breadcrumbs = [
    {
      level: "country",
      name: "India",
      icon: Globe,
      active: false
    },
    {
      level: "state", 
      name: currentLocation.state,
      icon: Map,
      active: true
    },
    {
      level: "district",
      name: currentLocation.district,
      icon: Building,
      active: false
    },
    {
      level: "ward",
      name: currentLocation.ward,
      icon: Building,
      active: false
    },
    {
      level: "panchayat",
      name: currentLocation.panchayat,
      icon: Home,
      active: false
    }
  ];

  const handleLevelClick = (level: string, name: string) => {
    // In a real app, this would navigate to different administrative levels
    console.log(`Navigating to ${level}: ${name}`);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center space-x-2 text-sm flex-wrap">
        {breadcrumbs.map((breadcrumb, index) => {
          const IconComponent = breadcrumb.icon;
          
          return (
            <div key={breadcrumb.level} className="flex items-center">
              <Button
                variant={breadcrumb.active ? "default" : "outline"}
                size="sm"
                onClick={() => handleLevelClick(breadcrumb.level, breadcrumb.name)}
                className={`flex items-center space-x-1 ${
                  breadcrumb.active 
                    ? "bg-saffron hover:bg-orange-600 text-white" 
                    : "hover:bg-yellow-50"
                }`}
                data-testid={`button-breadcrumb-${breadcrumb.level}`}
              >
                <IconComponent className="w-3 h-3" />
                <span>{breadcrumb.name}</span>
              </Button>
              
              {index < breadcrumbs.length - 1 && (
                <div className="mx-2 text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
