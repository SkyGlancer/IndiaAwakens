import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-navy text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-saffron via-white to-india-green rounded-full flex items-center justify-center">
                <i className="fas fa-lotus text-navy text-sm"></i>
              </div>
              <h3 className="text-xl font-bold">IndiaAwakens.org</h3>
            </div>
            <p className="text-gray-300 mb-4">
              Empowering citizens to improve their communities through collaborative civic engagement and transparent issue resolution.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-white transition">
                <i className="fab fa-facebook text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition">
                <i className="fab fa-twitter text-xl"></i>
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition">
                <i className="fab fa-instagram text-xl"></i>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <Link href="/">
                  <a className="hover:text-white transition">Browse Issues</a>
                </Link>
              </li>
              <li>
                <Link href="/submit">
                  <a className="hover:text-white transition">Submit Issue</a>
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">How It Works</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">Privacy Policy</a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-300">
              <li>
                <a href="#" className="hover:text-white transition">Help Center</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">Contact Us</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">Terms of Service</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">Community Guidelines</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
          <p>&copy; 2024 IndiaAwakens.org. All rights reserved. Made with ❤️ for a better India.</p>
        </div>
      </div>
    </footer>
  );
}
