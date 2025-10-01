// import React, { useState } from 'react';
// import { useAuth } from '../../context/AuthContext';
// import { useNavigate } from 'react-router-dom';
// import FoodPackageList from '../../components/Food/FoodPackageList';
// import Alert from '../../components/common/Alert';
// import { getHeroImage, getCategoryIcon } from '../../utils/imageUtils';
// import {
//   SparklesIcon,
//   TruckIcon,
//   CurrencyDollarIcon,
//   LeafIcon,
//   DevicePhoneMobileIcon
// } from '@heroicons/react/24/outline';

// const FoodPackagesPage = () => {
//   const { user } = useAuth();
//   const [alert, setAlert] = useState(null);

//   const handleBookingComplete = (bookingData) => {
//     setAlert({
//       type: 'success',
//       message: `Package booked successfully! Order number: ${bookingData.order_number}. You will receive a confirmation email shortly.`
//     });
    
//     // Scroll to top to show the alert
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
//       {/* Enhanced Hero Section */}
//       <div className="relative overflow-hidden">
//         <div 
//           className="absolute inset-0 bg-cover bg-center"
//           style={{
//             backgroundImage: `url(${getHeroImage('food')})`
//           }}
//         >
//           <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
//         </div>
        
//         <div className="relative container-custom py-24">
//           <div className="text-center text-white">
//             <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
//               <SparklesIcon className="w-4 h-4 mr-2" />
//               Special Food Packages
//             </div>
            
//             <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
//               Delicious Food
//               <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
//                 Packages
//               </span>
//             </h1>
            
//             <p className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed opacity-90">
//               Discover amazing meal packages from top food providers. Save money with combo deals and enjoy variety!
//             </p>
            
//             {/* Stats */}
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
//               <div className="text-center">
//                 <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
//                   <span className="text-2xl">{getCategoryIcon('food_provider')}</span>
//                 </div>
//                 <div className="text-3xl font-bold mb-1">50+</div>
//                 <div className="text-sm opacity-80 font-medium">Packages Available</div>
//               </div>
//               <div className="text-center">
//                 <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
//                   <span className="text-2xl">👨‍🍳</span>
//                 </div>
//                 <div className="text-3xl font-bold mb-1">25+</div>
//                 <div className="text-sm opacity-80 font-medium">Food Providers</div>
//               </div>
//               <div className="text-center">
//                 <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
//                   <span className="text-2xl">⭐</span>
//                 </div>
//                 <div className="text-3xl font-bold mb-1">4.8</div>
//                 <div className="text-sm opacity-80 font-medium">Average Rating</div>
//               </div>
//               <div className="text-center">
//                 <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
//                   <span className="text-2xl">💰</span>
//                 </div>
//                 <div className="text-3xl font-bold mb-1">30%</div>
//                 <div className="text-sm opacity-80 font-medium">Average Savings</div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Alert Section */}
//       <div className="container-custom -mt-12 relative z-10">
//         {alert && (
//           <div className="mb-8">
//             <Alert 
//               type={alert.type} 
//               message={alert.message} 
//               onClose={() => setAlert(null)}
//               autoClose={true}
//               duration={8000}
//             />
//           </div>
//         )}

//         {/* Main Content */}
//         <FoodPackageList 
//           showBookingModal={false}
//           onBookingComplete={handleBookingComplete}
//         />

//         {/* Features Section */}
//         <div className="section-padding bg-white rounded-2xl shadow-lg border border-gray-200 mt-12">
//           <div className="text-center mb-12">
//             <h3 className="heading-secondary text-gray-900">Why Choose Our Food Packages?</h3>
//             <p className="text-body text-gray-600 max-w-2xl mx-auto">
//               Get the best value with our carefully curated meal packages from top-rated restaurants
//             </p>
//           </div>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             <div className="text-center group">
//               <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
//                 <TruckIcon className="w-8 h-8 text-white" />
//               </div>
//               <h4 className="text-lg font-semibold text-gray-900 mb-2">Fast Delivery</h4>
//               <p className="text-gray-600">Get your food delivered within 30-60 minutes with real-time tracking</p>
//             </div>
            
//             <div className="text-center group">
//               <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
//                 <CurrencyDollarIcon className="w-8 h-8 text-white" />
//               </div>
//               <h4 className="text-lg font-semibold text-gray-900 mb-2">Best Prices</h4>
//               <p className="text-gray-600">Save up to 30% with our exclusive package deals and combo offers</p>
//             </div>
            
//             <div className="text-center group">
//               <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
//                 <LeafIcon className="w-8 h-8 text-white" />
//               </div>
//               <h4 className="text-lg font-semibold text-gray-900 mb-2">Fresh Ingredients</h4>
//               <p className="text-gray-600">All meals prepared with fresh, quality ingredients from trusted suppliers</p>
//             </div>
            
//             <div className="text-center group">
//               <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
//                 <DevicePhoneMobileIcon className="w-8 h-8 text-white" />
//               </div>
//               <h4 className="text-lg font-semibold text-gray-900 mb-2">Easy Booking</h4>
//               <p className="text-gray-600">Simple online booking with instant confirmation and secure payments</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FoodPackagesPage;
import React, { useState } from 'react';
 

import FoodPackageList from '../../components/Food/FoodPackageList';
import Alert from '../../components/common/Alert';
import { getHeroImage, getCategoryIcon } from '../../utils/imageUtils';
import {
  SparklesIcon,
  TruckIcon,
  CurrencyDollarIcon,
  CheckBadgeIcon,
  DevicePhoneMobileIcon
} from '@heroicons/react/24/outline';

const FoodPackagesPage = () => {
  

  const [alert, setAlert] = useState(null);

  const handleBookingComplete = (bookingData) => {
    setAlert({
      type: 'success',
      message: `Package booked successfully! Order number: ${bookingData.order_number}. You will receive a confirmation email shortly.`
    });
    
    // Scroll to top to show the alert
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Enhanced Hero Section */}
      <div className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${getHeroImage('food')})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>
        
        <div className="relative container-custom py-24">
          <div className="text-center text-white">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Special Food Packages
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Delicious Food
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
                Packages
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed opacity-90">
              Discover amazing meal packages from top food providers. Save money with combo deals and enjoy variety!
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
                  <span className="text-2xl">{getCategoryIcon('food_provider')}</span>
                </div>
                <div className="text-3xl font-bold mb-1">50+</div>
                <div className="text-sm opacity-80 font-medium">Packages Available</div>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
                  <span className="text-2xl">👨‍🍳</span>
                </div>
                <div className="text-3xl font-bold mb-1">25+</div>
                <div className="text-sm opacity-80 font-medium">Food Providers</div>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
                  <span className="text-2xl">⭐</span>
                </div>
                <div className="text-3xl font-bold mb-1">4.8</div>
                <div className="text-sm opacity-80 font-medium">Average Rating</div>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 border border-white/20">
                  <span className="text-2xl">💰</span>
                </div>
                <div className="text-3xl font-bold mb-1">30%</div>
                <div className="text-sm opacity-80 font-medium">Average Savings</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Section */}
      <div className="container-custom -mt-12 relative z-10">
        {alert && (
          <div className="mb-8">
            <Alert 
              type={alert.type} 
              message={alert.message} 
              onClose={() => setAlert(null)}
              autoClose={true}
              duration={8000}
            />
          </div>
        )}

        {/* Main Content */}
        <FoodPackageList 
          showBookingModal={false}
          onBookingComplete={handleBookingComplete}
        />

        {/* Features Section */}
        <div className="section-padding bg-white rounded-2xl shadow-lg border border-gray-200 mt-12">
          <div className="text-center mb-12">
            <h3 className="heading-secondary text-gray-900">Why Choose Our Food Packages?</h3>
            <p className="text-body text-gray-600 max-w-2xl mx-auto">
              Get the best value with our carefully curated meal packages from top-rated restaurants
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <TruckIcon className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Fast Delivery</h4>
              <p className="text-gray-600">Get your food delivered within 30-60 minutes with real-time tracking</p>
            </div>
            
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <CurrencyDollarIcon className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Best Prices</h4>
              <p className="text-gray-600">Save up to 30% with our exclusive package deals and combo offers</p>
            </div>
            
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <CheckBadgeIcon className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Fresh Ingredients</h4>
              <p className="text-gray-600">All meals prepared with fresh, quality ingredients from trusted suppliers</p>
            </div>
            
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                <DevicePhoneMobileIcon className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Easy Booking</h4>
              <p className="text-gray-600">Simple online booking with instant confirmation and secure payments</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodPackagesPage;