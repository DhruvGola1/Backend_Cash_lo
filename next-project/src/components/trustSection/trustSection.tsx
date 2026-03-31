const TrustSection = () => {
  return (
    <section className="py-12 sm:py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Why Sell With Us?
          </h2>
          <p className="text-gray-600">
            Trusted by thousands of happy customers
          </p>
        </div>

        {/* Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-store text-2xl text-emerald-600"></i>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Trusted Local Store
            </h3>
            <p className="text-sm text-gray-600">
              Established since 2015, serving the community with integrity
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-hand-holding-usd text-2xl text-emerald-600"></i>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Cash at Pickup</h3>
            <p className="text-sm text-gray-600">
              Get instant cash payment when our executive picks up your phone
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-ban text-2xl text-emerald-600"></i>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              No Hidden Charges
            </h3>
            <p className="text-sm text-gray-600">
              100% transparent pricing with no deductions or surprise fees
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-xl p-6 shadow-md text-center">
            <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-shield-alt text-2xl text-emerald-600"></i>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Safe & Secure</h3>
            <p className="text-sm text-gray-600">
              Your data is completely wiped and personal information protected
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
