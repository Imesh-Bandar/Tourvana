// import React from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   GlobeAltIcon,
//   UserGroupIcon,
//   ShieldCheckIcon,
//   HeartIcon,
//   SparklesIcon,
//   TrophyIcon,
//   MapPinIcon,
//   PhoneIcon,
//   EnvelopeIcon
// } from '@heroicons/react/24/outline';

// const AboutPage = () => {
//   const navigate = useNavigate();

//   const values = [
//     {
//       icon: HeartIcon,
//       title: 'Customer First',
//       description: 'Your satisfaction and memorable experiences are our top priority. We go above and beyond to ensure every journey is exceptional.'
//     },
//     {
//       icon: ShieldCheckIcon,
//       title: 'Trust & Safety',
//       description: 'All our service providers are verified and vetted. Your safety and security are paramount in everything we do.'
//     },
//     {
//       icon: SparklesIcon,
//       title: 'Quality Service',
//       description: 'We partner with only the best local providers to ensure you receive top-quality experiences and services.'
//     },
//     {
//       icon: GlobeAltIcon,
//       title: 'Local Expertise',
//       description: 'Connect with authentic local guides and providers who know their destinations inside and out.'
//     }
//   ];

//   const stats = [
//     { number: '10,000+', label: 'Happy Tourists' },
//     { number: '500+', label: 'Service Providers' },
//     { number: '50+', label: 'Destinations' },
//     { number: '4.8/5', label: 'Average Rating' }
//   ];

//   const team = [
//     {
//       name: 'Sarah Johnson',
//       role: 'Founder & CEO',
//       image: '👩‍💼',
//       description: 'Tourism industry veteran with 15 years of experience'
//     },
//     {
//       name: 'Michael Chen',
//       role: 'Head of Operations',
//       image: '👨‍💼',
//       description: 'Expert in hospitality management and customer service'
//     },
//     {
//       name: 'Emily Rodriguez',
//       role: 'Lead Developer',
//       image: '👩‍💻',
//       description: 'Technology enthusiast building seamless booking experiences'
//     },
//     {
//       name: 'David Thompson',
//       role: 'Marketing Director',
//       image: '👨‍🎨',
//       description: 'Creative storyteller connecting travelers with experiences'
//     }
//   ];

//   return (
//     <>
//       <div className="min-h-screen bg-gray-50">
//         {/* Hero Section */}
//         <section
//           className="relative bg-cover bg-center bg-no-repeat"
//           style={{
//             backgroundImage:
//               "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80')", // 🌅 Replace with your image URL
//           }}
//         >
//           {/* Overlay */}
//           <div className="absolute inset-0 bg-black/40"></div>

//           {/* Content */}
//           <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-32 text-white">
//             <h1 className="text-5xl md:text-6xl font-bold mb-6">About Tourvana</h1>
//             <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-95">
//               Your trusted partner for unforgettable travel experiences
//             </p>

//             <div className="flex justify-center gap-4">
//               <button
//                 onClick={() => navigate('/tourist/book-service')}
//                 className="bg-white text-orange-600 px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all transform hover:scale-105"
//               >
//                 Start Exploring
//               </button>
//               <button
//                 onClick={() => navigate('/contact')}
//                 className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-orange-600 transition-all"
//               >
//                 Contact Us
//               </button>
//             </div>
//           </div>
//         </section>
//       </div>


//       {/* Our Story */}
//       <section className="py-16 bg-white">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
//             <div>
//               <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
//               <div className="space-y-4 text-gray-600 text-lg">
//                 <p>
//                   Tourvana was born from a simple belief: travel should be accessible, authentic, and unforgettable.
//                   Founded in 2020, we set out to bridge the gap between travelers seeking genuine experiences and
//                   local service providers passionate about sharing their expertise.
//                 </p>
//                 <p>
//                   What started as a small platform connecting tourists with local guides has grown into a comprehensive
//                   ecosystem encompassing tours, hotels, restaurants, and events. Our mission remains unchanged: to make
//                   every journey extraordinary by connecting travelers with trusted local providers.
//                 </p>
//                 <p>
//                   Today, we're proud to serve thousands of tourists and support hundreds of local businesses, creating
//                   meaningful connections and memorable experiences across the globe.
//                 </p>
//               </div>
//             </div>
//             <div className="relative">
//               <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl p-8 text-white">
//                 <div className="space-y-6">
//                   <div className="flex items-center gap-4">
//                     <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
//                       <TrophyIcon className="w-8 h-8" />
//                     </div>
//                     <div>
//                       <h3 className="text-2xl font-bold">5 Years</h3>
//                       <p className="opacity-90">of Excellence</p>
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-4">
//                     <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
//                       <UserGroupIcon className="w-8 h-8" />
//                     </div>
//                     <div>
//                       <h3 className="text-2xl font-bold">10,000+</h3>
//                       <p className="opacity-90">Happy Customers</p>
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-4">
//                     <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
//                       <GlobeAltIcon className="w-8 h-8" />
//                     </div>
//                     <div>
//                       <h3 className="text-2xl font-bold">50+</h3>
//                       <p className="opacity-90">Destinations</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Stats Section */}
//       <section className="py-16 bg-gray-100">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">
//             Our Impact
//           </h2>
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
//             {stats.map((stat, index) => (
//               <div key={index} className="text-center">
//                 <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
//                   <p className="text-4xl font-bold text-orange-600 mb-2">{stat.number}</p>
//                   <p className="text-gray-600 font-medium">{stat.label}</p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Our Values */}
//       <section className="py-16 bg-white">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-12">
//             <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Values</h2>
//             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//               The principles that guide everything we do
//             </p>
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {values.map((value, index) => (
//               <div key={index} className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-all transform hover:-translate-y-1">
//                 <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
//                   <value.icon className="w-7 h-7 text-orange-600" />
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
//                 <p className="text-gray-600">{value.description}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Team Section */}
//       <section className="py-16 bg-gray-100">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="text-center mb-12">
//             <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
//             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//               Passionate professionals dedicated to your travel experience
//             </p>
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//             {team.map((member, index) => (
//               <div key={index} className="bg-white rounded-xl shadow-md p-6 text-center hover:shadow-lg transition-shadow">
//                 <div className="text-6xl mb-4">{member.image}</div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
//                 <p className="text-orange-600 font-semibold mb-3">{member.role}</p>
//                 <p className="text-gray-600 text-sm">{member.description}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Mission & Vision */}
//       <section className="py-16 bg-white">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
//             <div className="bg-gradient-to-br from-orange-50 to-pink-50 rounded-2xl p-8">
//               <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mb-6">
//                 <SparklesIcon className="w-8 h-8 text-white" />
//               </div>
//               <h3 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h3>
//               <p className="text-gray-700 text-lg leading-relaxed">
//                 To empower travelers with seamless access to authentic local experiences while supporting
//                 local businesses and communities. We strive to make travel planning effortless, ensuring
//                 every journey is safe, memorable, and enriching.
//               </p>
//             </div>
//             <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8">
//               <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mb-6">
//                 <GlobeAltIcon className="w-8 h-8 text-white" />
//               </div>
//               <h3 className="text-3xl font-bold text-gray-900 mb-4">Our Vision</h3>
//               <p className="text-gray-700 text-lg leading-relaxed">
//                 To become the world's most trusted travel platform, connecting millions of travelers with
//                 exceptional local experiences. We envision a future where travel is sustainable, accessible,
//                 and creates lasting positive impact on communities worldwide.
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="py-16 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 text-white">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
//           <h2 className="text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
//           <p className="text-xl mb-8 opacity-95">
//             Join thousands of satisfied travelers who have discovered amazing experiences through Tourvana
//           </p>
//           <div className="flex flex-col sm:flex-row gap-4 justify-center">
//             <button
//               onClick={() => navigate('/signup')}
//               className="bg-white text-orange-600 px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all transform hover:scale-105"
//             >
//               Sign Up Now
//             </button>
//             <button
//               onClick={() => navigate('/tourist/book-service')}
//               className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-orange-600 transition-all"
//             >
//               Browse Services
//             </button>
//           </div>
//         </div>
//       </section>
//     </>
//   );
// };

// export default AboutPage;


import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GlobeAltIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  HeartIcon,
  SparklesIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';

const AboutPage = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: HeartIcon,
      title: 'Customer First',
      description:
        'Your satisfaction and memorable experiences are our top priority. We go above and beyond to ensure every journey is exceptional.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Trust & Safety',
      description:
        'All our service providers are verified and vetted. Your safety and security are paramount in everything we do.',
    },
    {
      icon: SparklesIcon,
      title: 'Quality Service',
      description:
        'We partner with only the best local providers to ensure you receive top-quality experiences and services.',
    },
    {
      icon: GlobeAltIcon,
      title: 'Local Expertise',
      description:
        'Connect with authentic local guides and providers who know their destinations inside and out.',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Happy Tourists' },
    { number: '500+', label: 'Service Providers' },
    { number: '50+', label: 'Destinations' },
    { number: '4.8/5', label: 'Average Rating' },
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'Founder & CEO',
      image: '👩‍💼',
      description: 'Tourism industry veteran with 15 years of experience',
    },
    {
      name: 'Michael Chen',
      role: 'Head of Operations',
      image: '👨‍💼',
      description: 'Expert in hospitality management and customer service',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Lead Developer',
      image: '👩‍💻',
      description: 'Technology enthusiast building seamless booking experiences',
    },
    {
      name: 'David Thompson',
      role: 'Marketing Director',
      image: '👨‍🎨',
      description: 'Creative storyteller connecting travelers with experiences',
    },
  ];

  return (
    <>
      {/* Hero Section */}
      <section
        className="relative bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-32 text-white">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">About Tourvana</h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-95">
            Your trusted partner for unforgettable travel experiences
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate('/tourist/book-service')}
              className="bg-white text-orange-600 px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all transform hover:scale-105"
            >
              Start Exploring
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-orange-600 transition-all"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section
        className="relative py-16 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-white/90"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-700 text-lg">
                <p>
                  Tourvana was born from a simple belief: travel should be accessible, authentic, and unforgettable.
                  Founded in 2020, we set out to bridge the gap between travelers seeking genuine experiences and
                  local service providers passionate about sharing their expertise.
                </p>
                <p>
                  What started as a small platform connecting tourists with local guides has grown into a comprehensive
                  ecosystem encompassing tours, hotels, restaurants, and events. Our mission remains unchanged: to make
                  every journey extraordinary by connecting travelers with trusted local providers.
                </p>
                <p>
                  Today, we're proud to serve thousands of tourists and support hundreds of local businesses, creating
                  meaningful connections and memorable experiences across the globe.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl p-8 text-white">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <TrophyIcon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">5 Years</h3>
                      <p className="opacity-90">of Excellence</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <UserGroupIcon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">10,000+</h3>
                      <p className="opacity-90">Happy Customers</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <GlobeAltIcon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">50+</h3>
                      <p className="opacity-90">Destinations</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className="relative py-16 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gray-900/70"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <h2 className="text-4xl font-bold text-center mb-12">Our Impact</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center bg-white/10 rounded-xl p-6 hover:shadow-lg transition-shadow">
                <p className="text-4xl font-bold text-orange-400 mb-2">{stat.number}</p>
                <p className="font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section
        className="relative py-16 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-white/90"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-xl p-6 hover:shadow-lg transition-all transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                  <value.icon className="w-7 h-7 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section
        className="relative py-16 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gray-900/70"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-xl max-w-3xl mx-auto">
              Passionate professionals dedicated to your travel experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white/10 rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
                <div className="text-6xl mb-4">{member.image}</div>
                <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                <p className="text-orange-300 font-semibold mb-3">{member.role}</p>
                <p className="text-gray-200 text-sm">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative py-16 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600/90 via-pink-600/90 to-purple-700/90"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl mb-8 opacity-95">
            Join thousands of satisfied travelers who have discovered amazing experiences through Tourvana
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/signup')}
              className="bg-white text-orange-600 px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all transform hover:scale-105"
            >
              Sign Up Now
            </button>
            <button
              onClick={() => navigate('/tourist/book-service')}
              className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-orange-600 transition-all"
            >
              Browse Services
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPage;

