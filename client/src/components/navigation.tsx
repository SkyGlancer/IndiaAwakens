import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Browse Issues", active: location === "/" },
    { href: "/submit", label: "Submit Issue", active: location === "/submit" },
    { href: "#", label: "About", active: false },
  ];

  return (
    <nav className="bg-white shadow-lg border-b-4 border-saffron">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-saffron via-white to-india-green rounded-full flex items-center justify-center">
                <i className="fas fa-lotus text-navy text-sm"></i>
              </div>
              <h1 className="text-xl font-bold text-navy">IndiaAwakens.org</h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a className={`font-medium transition ${
                  item.active 
                    ? "text-navy" 
                    : "text-gray-700 hover:text-navy"
                }`}>
                  {item.label}
                </a>
              </Link>
            ))}
            <Button 
              className="bg-navy hover:bg-blue-800"
              data-testid="button-login"
            >
              <User className="w-4 h-4 mr-2" />
              Login
            </Button>
          </div>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                className="md:hidden"
                data-testid="button-mobile-menu"
              >
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <a 
                      className={`block py-2 font-medium transition ${
                        item.active 
                          ? "text-navy" 
                          : "text-gray-700 hover:text-navy"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </Link>
                ))}
                <Button className="bg-navy hover:bg-blue-800 mt-4">
                  <User className="w-4 h-4 mr-2" />
                  Login
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
