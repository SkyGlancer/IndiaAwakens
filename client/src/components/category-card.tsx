import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Construction, 
  Heart, 
  GraduationCap, 
  Droplet, 
  Zap, 
  Leaf, 
  Shield, 
  Building 
} from "lucide-react";

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    icon: string;
    color: string;
    description: string;
    issueCount: number;
  };
  isSelected: boolean;
  onClick: () => void;
}

const iconMap = {
  "road": Construction,
  "heartbeat": Heart,
  "graduation-cap": GraduationCap,
  "tint": Droplet,
  "bolt": Zap,
  "leaf": Leaf,
  "shield-alt": Shield,
  "building": Building,
};

export default function CategoryCard({ category, isSelected, onClick }: CategoryCardProps) {
  const IconComponent = iconMap[category.icon as keyof typeof iconMap] || Construction;
  
  const getCardColor = () => {
    const colors: Record<string, string> = {
      "saffron": "from-orange-50 to-orange-100",
      "red-500": "from-red-50 to-red-100",
      "blue-500": "from-blue-50 to-blue-100",
      "cyan-500": "from-cyan-50 to-cyan-100",
      "yellow-500": "from-yellow-50 to-yellow-100",
      "india-green": "from-green-50 to-green-100",
      "purple-500": "from-purple-50 to-purple-100",
      "indigo-500": "from-indigo-50 to-indigo-100",
    };
    return colors[category.color] || "from-gray-50 to-gray-100";
  };

  const getIconColor = () => {
    const colors: Record<string, string> = {
      "saffron": "text-saffron",
      "red-500": "text-red-500",
      "blue-500": "text-blue-500", 
      "cyan-500": "text-cyan-500",
      "yellow-500": "text-yellow-500",
      "india-green": "text-india-green",
      "purple-500": "text-purple-500",
      "indigo-500": "text-indigo-500",
    };
    return colors[category.color] || "text-gray-500";
  };

  const getBadgeColor = () => {
    const colors: Record<string, string> = {
      "saffron": "bg-saffron",
      "red-500": "bg-red-500",
      "blue-500": "bg-blue-500",
      "cyan-500": "bg-cyan-500", 
      "yellow-500": "bg-yellow-500",
      "india-green": "bg-india-green",
      "purple-500": "bg-purple-500",
      "indigo-500": "bg-indigo-500",
    };
    return colors[category.color] || "bg-gray-500";
  };

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 ${
        isSelected ? "ring-2 ring-navy shadow-lg" : ""
      }`}
      onClick={onClick}
      data-testid={`card-category-${category.id}`}
    >
      <CardContent className={`p-6 bg-gradient-to-br ${getCardColor()}`}>
        <div className="text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${getBadgeColor()}`}>
            <IconComponent className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-semibold text-gray-800 mb-2">{category.name}</h3>
          <p className="text-sm text-gray-600 mb-3">{category.description}</p>
          <Badge 
            className={`${getBadgeColor()} text-white text-xs`}
            data-testid={`badge-issue-count-${category.id}`}
          >
            {category.issueCount} Issues
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
