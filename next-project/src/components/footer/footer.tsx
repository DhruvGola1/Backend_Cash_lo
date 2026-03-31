const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-emerald-500 w-10 h-10 rounded-lg flex items-center justify-center font-bold">
                SP
              </div>
              <span className="text-xl font-bold">Cash Lo</span>
            </div>
            <p className="text-gray-400 text-sm">
              Your trusted partner for selling old mobile phones at the best
              prices in town.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact Us</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <p>
                <i className="fas fa-phone mr-2"></i>
                +91 98765 43210
              </p>
              <p>
                <i className="fas fa-envelope mr-2"></i>
                support@sellphone.com
              </p>
              <p>
                <i className="fas fa-map-marker-alt mr-2"></i>
                123 Main Street, Mumbai, India
              </p>
            </div>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-semibold mb-4">Connect With Us</h3>
            <div className="flex space-x-4">
              <a
                href="#"
                className="bg-gray-800 hover:bg-emerald-600 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              >
                <i className="fab fa-whatsapp text-xl"></i>
              </a>

              <a
                href="#"
                className="bg-gray-800 hover:bg-emerald-600 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              >
                <i className="fab fa-facebook-f text-xl"></i>
              </a>

              <a
                href="#"
                className="bg-gray-800 hover:bg-emerald-600 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              >
                <i className="fab fa-instagram text-xl"></i>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2024 SellPhone. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
