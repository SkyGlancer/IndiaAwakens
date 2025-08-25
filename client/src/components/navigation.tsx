import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import { Menu, User, LogOut, Moon, Sun } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const navItems = [
    { href: "/", label: "Browse Issues", active: location === "/" },
    ...(isAuthenticated ? [{ href: "/submit", label: "Submit Issue", active: location === "/submit" }] : []),
    { href: "#", label: "About", active: false },
  ];

  return (
    <>
    <nav className="bg-white dark:bg-gray-900 shadow-lg border-b-4 border-saffron dark:border-orange-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-saffron via-white to-india-green rounded-full flex items-center justify-center">
                <i className="fas fa-lotus text-navy text-sm"></i>
              </div>
              <h1 className="text-xl font-bold text-navy dark:text-orange-400">IndiaAwakens.org</h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a className={`font-medium transition ${
                  item.active 
                    ? "text-navy dark:text-orange-400" 
                    : "text-gray-700 dark:text-gray-300 hover:text-navy dark:hover:text-orange-400"
                }`}>
                  {item.label}
                </a>
              </Link>
            ))}
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="text-gray-700 dark:text-gray-300 hover:text-navy dark:hover:text-orange-400"
                data-testid="button-theme-toggle"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </Button>
              
              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Welcome, {user?.firstName || user?.email || 'User'}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="text-gray-700 dark:text-gray-300 hover:text-red-600"
                    data-testid="button-logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  className="bg-navy hover:bg-blue-800 dark:bg-orange-600 dark:hover:bg-orange-700"
                  onClick={handleLogin}
                  data-testid="button-login"
                >
                  <User className="w-4 h-4 mr-2" />
                  Login
                </Button>
              )}
            </div>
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
            <SheetContent side="right" className="bg-white dark:bg-gray-900">
              <div className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <a 
                      className={`block py-2 font-medium transition ${
                        item.active 
                          ? "text-navy dark:text-orange-400" 
                          : "text-gray-700 dark:text-gray-300 hover:text-navy dark:hover:text-orange-400"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </Link>
                ))}
                <div className="mt-4 space-y-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleTheme}
                    className="w-full justify-start text-gray-700 dark:text-gray-300 hover:text-navy dark:hover:text-orange-400"
                  >
                    {theme === "light" ? <Moon className="w-4 h-4 mr-2" /> : <Sun className="w-4 h-4 mr-2" />}
                    {theme === "light" ? "Dark Mode" : "Light Mode"}
                  </Button>
                  
                  {isAuthenticated ? (
                    <div className="space-y-2">
                      <div className="text-sm text-gray-700 dark:text-gray-300 px-3 py-2">
                        Welcome, {user?.firstName || user?.email || 'User'}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className="w-full justify-start text-red-600 hover:text-red-700"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      className="bg-navy hover:bg-blue-800 dark:bg-orange-600 dark:hover:bg-orange-700 w-full"
                      onClick={() => {
                        handleLogin();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <User className="w-4 h-4 mr-2" />
                      Login
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
    
    </>
  );
}
