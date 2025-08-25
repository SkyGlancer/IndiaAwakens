import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Camera, Video, FileText, X, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "@/hooks/use-geolocation";
import { queryClient } from "@/lib/queryClient";

const categories = [
  { value: "infrastructure", label: "Infrastructure", subcategories: ["road-damage", "potholes", "traffic-signals", "bridge-maintenance"] },
  { value: "health", label: "Health", subcategories: ["hospital-issues", "sanitation", "medical-facilities"] },
  { value: "education", label: "Education", subcategories: ["school-facilities", "library-issues", "educational-resources"] },
  { value: "water", label: "Water", subcategories: ["pipeline-leak", "water-shortage", "drainage", "flooding"] },
  { value: "power", label: "Power", subcategories: ["power-outage", "street-lights", "electrical-hazards"] },
  { value: "environment", label: "Environment", subcategories: ["waste-management", "air-pollution", "noise-pollution", "tree-cutting"] },
  { value: "safety", label: "Safety", subcategories: ["crime-report", "fire-safety", "emergency-response"] },
  { value: "housing", label: "Housing", subcategories: ["construction-issues", "illegal-construction", "building-maintenance"] }
];

interface FormData {
  category: string;
  subcategory: string;
  title: string;
  description: string;
  exactAddress: string;
  startLeft: string;
  startRight: string;
  endLeft: string;
  endRight: string;
  state: string;
  district: string;
  ward: string;
  panchayat: string;
}

export default function SubmitIssue() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { getCurrentPosition } = useGeolocation();
  
  const [formData, setFormData] = useState<FormData>({
    category: "",
    subcategory: "",
    title: "",
    description: "",
    exactAddress: "",
    startLeft: "",
    startRight: "",
    endLeft: "",
    endRight: "",
    state: "Maharashtra",
    district: "Mumbai",
    ward: "Ward 12",
    panchayat: "Bandra East"
  });

  const [files, setFiles] = useState<{
    photos: File[];
    videos: File[];
    documents: File[];
  }>({
    photos: [],
    videos: [],
    documents: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formDataToSend = new FormData();
      
      // Append issue data
      const issueData = {
        category: data.category,
        subcategory: data.subcategory,
        title: data.title,
        description: data.description,
        location: {
          state: data.state,
          district: data.district,
          ward: data.ward,
          panchayat: data.panchayat,
          exactAddress: data.exactAddress,
          coordinates: {
            startLeft: data.startLeft || undefined,
            startRight: data.startRight || undefined,
            endLeft: data.endLeft || undefined,
            endRight: data.endRight || undefined
          }
        },
        status: "open",
        priority: "medium"
      };
      
      formDataToSend.append('issueData', JSON.stringify(issueData));
      
      // Append files
      files.photos.forEach(file => formDataToSend.append('photos', file));
      files.videos.forEach(file => formDataToSend.append('videos', file));
      files.documents.forEach(file => formDataToSend.append('documents', file));
      
      const response = await fetch('/api/issues', {
        method: 'POST',
        body: formDataToSend,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit issue');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Issue submitted successfully",
        description: "Your issue has been reported and will be reviewed by the community.",
      });
      setLocation(`/issue/${data.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to submit issue",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    }
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.category) newErrors.category = "Please select a category";
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.exactAddress.trim()) newErrors.exactAddress = "Address is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      submitMutation.mutate(formData);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleFileUpload = (type: keyof typeof files, uploadedFiles: FileList | null) => {
    if (!uploadedFiles) return;
    
    const fileArray = Array.from(uploadedFiles);
    setFiles(prev => ({
      ...prev,
      [type]: [...prev[type], ...fileArray]
    }));
  };

  const removeFile = (type: keyof typeof files, index: number) => {
    setFiles(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const handleUseCurrentLocation = async () => {
    try {
      const position = await getCurrentPosition();
      // In a real app, you'd use reverse geocoding to get the address
      toast({
        title: "Location detected",
        description: `Coordinates: ${position.coords.latitude}, ${position.coords.longitude}`,
      });
      
      setFormData(prev => ({
        ...prev,
        startLeft: `${position.coords.latitude}, ${position.coords.longitude}`
      }));
    } catch (error: any) {
      toast({
        title: "Location access denied",
        description: error.message || "Please enable location access or enter coordinates manually.",
        variant: "destructive",
      });
    }
  };

  const selectedCategory = categories.find(cat => cat.value === formData.category);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Submit New Issue</CardTitle>
            <p className="text-gray-600">
              Report issues in your area to help improve your community
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Issue Category *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => {
                      handleInputChange("category", value);
                      handleInputChange("subcategory", ""); // Reset subcategory
                    }}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && <p className="text-sm text-red-500">{errors.category}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subcategory">Sub-category</Label>
                  <Select 
                    value={formData.subcategory} 
                    onValueChange={(value) => handleInputChange("subcategory", value)}
                    disabled={!formData.category}
                  >
                    <SelectTrigger data-testid="select-subcategory">
                      <SelectValue placeholder="Select Sub-category" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedCategory?.subcategories.map(sub => (
                        <SelectItem key={sub} value={sub}>
                          {sub.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Issue Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Issue Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="Brief title describing the issue"
                  data-testid="input-title"
                />
                {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>

              {/* Issue Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Provide detailed description of the issue"
                  rows={4}
                  data-testid="textarea-description"
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
              </div>

              {/* Location Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Location Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="exactAddress">Exact Address *</Label>
                    <Input
                      id="exactAddress"
                      value={formData.exactAddress}
                      onChange={(e) => handleInputChange("exactAddress", e.target.value)}
                      placeholder="Complete address"
                      data-testid="input-address"
                    />
                    {errors.exactAddress && <p className="text-sm text-red-500">{errors.exactAddress}</p>}
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleUseCurrentLocation}
                      className="w-full"
                      data-testid="button-use-location"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      Use Current Location
                    </Button>
                  </div>
                </div>

                {/* Administrative Levels */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input
                      value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      data-testid="input-state"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>District</Label>
                    <Input
                      value={formData.district}
                      onChange={(e) => handleInputChange("district", e.target.value)}
                      data-testid="input-district"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ward</Label>
                    <Input
                      value={formData.ward}
                      onChange={(e) => handleInputChange("ward", e.target.value)}
                      data-testid="input-ward"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Panchayat</Label>
                    <Input
                      value={formData.panchayat}
                      onChange={(e) => handleInputChange("panchayat", e.target.value)}
                      data-testid="input-panchayat"
                    />
                  </div>
                </div>

                {/* Coordinate Points */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startLeft">Start Point Left</Label>
                    <Input
                      id="startLeft"
                      value={formData.startLeft}
                      onChange={(e) => handleInputChange("startLeft", e.target.value)}
                      placeholder="Latitude, Longitude"
                      data-testid="input-start-left"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startRight">Start Point Right</Label>
                    <Input
                      id="startRight"
                      value={formData.startRight}
                      onChange={(e) => handleInputChange("startRight", e.target.value)}
                      placeholder="Latitude, Longitude"
                      data-testid="input-start-right"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endLeft">End Point Left</Label>
                    <Input
                      id="endLeft"
                      value={formData.endLeft}
                      onChange={(e) => handleInputChange("endLeft", e.target.value)}
                      placeholder="Latitude, Longitude"
                      data-testid="input-end-left"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endRight">End Point Right</Label>
                    <Input
                      id="endRight"
                      value={formData.endRight}
                      onChange={(e) => handleInputChange("endRight", e.target.value)}
                      placeholder="Latitude, Longitude"
                      data-testid="input-end-right"
                    />
                  </div>
                </div>
              </div>

              {/* File Uploads */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Attachments</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Photo Upload */}
                  <div className="space-y-2">
                    <Label>Photos</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-saffron transition">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFileUpload('photos', e.target.files)}
                        className="hidden"
                        id="photoUpload"
                        data-testid="input-photos"
                      />
                      <label htmlFor="photoUpload" className="cursor-pointer">
                        <Camera className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <div className="text-sm text-gray-600">Upload Photos</div>
                      </label>
                    </div>
                    {files.photos.length > 0 && (
                      <div className="space-y-1">
                        {files.photos.map((file, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="truncate">{file.name}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile('photos', index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Video Upload */}
                  <div className="space-y-2">
                    <Label>Videos</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-saffron transition">
                      <input
                        type="file"
                        accept="video/*"
                        multiple
                        onChange={(e) => handleFileUpload('videos', e.target.files)}
                        className="hidden"
                        id="videoUpload"
                        data-testid="input-videos"
                      />
                      <label htmlFor="videoUpload" className="cursor-pointer">
                        <Video className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <div className="text-sm text-gray-600">Upload Videos</div>
                      </label>
                    </div>
                    {files.videos.length > 0 && (
                      <div className="space-y-1">
                        {files.videos.map((file, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="truncate">{file.name}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile('videos', index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Document Upload */}
                  <div className="space-y-2">
                    <Label>Documents</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-saffron transition">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        multiple
                        onChange={(e) => handleFileUpload('documents', e.target.files)}
                        className="hidden"
                        id="docUpload"
                        data-testid="input-documents"
                      />
                      <label htmlFor="docUpload" className="cursor-pointer">
                        <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <div className="text-sm text-gray-600">Upload Documents</div>
                      </label>
                    </div>
                    {files.documents.length > 0 && (
                      <div className="space-y-1">
                        {files.documents.map((file, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="truncate">{file.name}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFile('documents', index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/")}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="bg-saffron hover:bg-orange-600"
                  data-testid="button-submit-issue"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {submitMutation.isPending ? "Submitting..." : "Submit Issue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}
