"use client";

const Hero = ({ onStartSelling }) => {
  return (
    <section className="bg-gradient-to-b from-emerald-50 to-white py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Sell Your Old Phone at
            <br className="sm:hidden" />{" "}
            <span className="text-emerald-600">Best Price</span>
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Get instant quotes for your used mobile phones with free doorstep
            pickup from a trusted local store
          </p>

          {/* Features */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mb-10">
            <div className="flex items-center space-x-2">
              <div className="bg-emerald-100 p-2 rounded-full">
                <i className="fas fa-truck text-emerald-600"></i>
              </div>
              <span className="text-sm sm:text-base font-medium text-gray-700">
                Free Pickup
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <div className="bg-emerald-100 p-2 rounded-full">
                <i className="fas fa-bolt text-emerald-600"></i>
              </div>
              <span className="text-sm sm:text-base font-medium text-gray-700">
                Instant Price
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <div className="bg-emerald-100 p-2 rounded-full">
                <i className="fas fa-shield-alt text-emerald-600"></i>
              </div>
              <span className="text-sm sm:text-base font-medium text-gray-700">
                Trusted Store
              </span>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={onStartSelling}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            Sell Your Phone Now
            <i className="fas fa-arrow-right ml-2"></i>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
