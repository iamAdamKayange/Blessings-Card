// src/pages/Landing.tsx

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Palette, 
  Users, 
  Send, 
  QrCode, 
  BarChart3,
  ArrowRight,
  CheckCircle,
  Star,
  Shield,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface LandingProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onGetStarted, onLogin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    { icon: <Palette className="w-6 h-6" />, title: 'Card Designer', desc: 'Drag & drop card designer with professional templates' },
    { icon: <Users className="w-6 h-6" />, title: 'Guest Management', desc: 'Manage guests, generate QR codes & serial numbers' },
    { icon: <Send className="w-6 h-6" />, title: 'WhatsApp Integration', desc: 'Send invitations directly via WhatsApp' },
    { icon: <QrCode className="w-6 h-6" />, title: 'QR Scanner', desc: 'Quick check-in with QR code scanning' },
    { icon: <BarChart3 className="w-6 h-6" />, title: 'Analytics', desc: 'Track attendance and export reports' },
    { icon: <Shield className="w-6 h-6" />, title: 'Secure & Safe', desc: 'Your data is protected and secure' },
  ];

  const stats = [
    { value: '10K+', label: 'Events Created' },
    { value: '50K+', label: 'Guests Invited' },
    { value: '98%', label: 'Satisfaction Rate' },
    { value: '24/7', label: 'Support' },
  ];

  const testimonials = [
    { name: 'Sarah Johnson', role: 'Wedding Planner', content: 'This platform made my wedding invitation process so easy! The QR code check-in was a lifesaver.', rating: 5 },
    { name: 'Michael Chen', role: 'Event Manager', content: 'Best invitation management system I have ever used. My clients love it!', rating: 5 },
    { name: 'Amanda Lee', role: 'Birthday Organizer', content: 'Amazing features and very user-friendly. Highly recommended!', rating: 5 },
  ];

  const pricing = [
    { name: 'Free', price: '$0', features: ['Up to 50 guests', 'Basic templates', 'Email support', 'QR codes'], popular: false },
    { name: 'Pro', price: '$29', features: ['Up to 500 guests', 'Premium templates', 'WhatsApp integration', 'Priority support', 'Analytics'], popular: true },
    { name: 'Enterprise', price: 'Custom', features: ['Unlimited guests', 'Custom branding', 'Dedicated support', 'API access', 'White label'], popular: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-gray-900/95 shadow-lg backdrop-blur-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                Blessings Tech
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition">Features</a>
              <a href="#how-it-works" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition">How it Works</a>
              <a href="#pricing" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition">Pricing</a>
              <a href="#testimonials" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 transition">Testimonials</a>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={onLogin}
                className="px-5 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
              >
                Log in
              </button>
              <button
                onClick={onGetStarted}
                className="px-5 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition shadow-md"
              >
                Get Started
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-4">
            <div className="flex flex-col space-y-3 px-4">
              <a href="#features" className="py-2 text-gray-600 dark:text-gray-300 hover:text-primary-600" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#how-it-works" className="py-2 text-gray-600 dark:text-gray-300 hover:text-primary-600" onClick={() => setMobileMenuOpen(false)}>How it Works</a>
              <a href="#pricing" className="py-2 text-gray-600 dark:text-gray-300 hover:text-primary-600" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
              <a href="#testimonials" className="py-2 text-gray-600 dark:text-gray-300 hover:text-primary-600" onClick={() => setMobileMenuOpen(false)}>Testimonials</a>
              <div className="pt-3 flex gap-3">
                <button onClick={onLogin} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700">Log in</button>
                <button onClick={onGetStarted} className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg">Sign up</button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200/30 dark:bg-primary-900/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Professional Event Management</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6">
            Create Beautiful
            <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent"> Invitation Cards</span>
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10">
            Design stunning invitation cards, manage guests with QR codes, and send invitations via WhatsApp. All in one platform.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 transition shadow-lg text-lg font-semibold flex items-center gap-2 justify-center"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onLogin}
              className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition text-lg font-semibold"
            >
              View Demo
            </button>
          </div>
          
          <div className="mt-12 flex flex-wrap justify-center gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-3xl font-bold text-primary-600">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Powerful features to manage your entire event invitation process
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition border border-gray-100 dark:border-gray-700 group">
                <div className="w-12 h-12 bg-gradient-to-r from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 rounded-lg flex items-center justify-center text-primary-600 mb-4 group-hover:scale-110 transition">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Simple 4-step process to create and send invitations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Create Project', desc: 'Start by creating your event project', icon: <Sparkles className="w-8 h-8" /> },
              { step: '2', title: 'Design Card', desc: 'Use drag & drop designer to create beautiful cards', icon: <Palette className="w-8 h-8" /> },
              { step: '3', title: 'Add Guests', desc: 'Import guests and generate QR codes', icon: <Users className="w-8 h-8" /> },
              { step: '4', title: 'Send Invitations', desc: 'Share via WhatsApp or SMS', icon: <Send className="w-8 h-8" /> },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 relative">
                  {item.step}
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center text-primary-600">
                    {item.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-white dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Choose the plan that works for you
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan, idx) => (
              <div key={idx} className={`rounded-xl p-6 border ${plan.popular ? 'border-primary-500 shadow-xl relative bg-white dark:bg-gray-800' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary-600 text-white px-4 py-1 rounded-full text-sm">
                    Most Popular
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{plan.name}</h3>
                  <div className="text-4xl font-bold text-primary-600">{plan.price}</div>
                  {plan.price !== 'Custom' && <span className="text-gray-500">/month</span>}
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={onGetStarted}
                  className={`w-full py-3 rounded-lg font-semibold transition ${plan.popular ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white' : 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Loved by Thousands
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              See what our customers say about us
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-primary-100 mb-8">
            Join thousands of event organizers using Blessings Tech Soln Cards
          </p>
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-white text-primary-600 rounded-xl hover:bg-gray-100 transition shadow-lg text-lg font-semibold flex items-center gap-2 mx-auto"
          >
            Start Creating Now
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gray-900 text-gray-400">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">Blessings Tech</span>
              </div>
              <p className="text-sm">Professional event invitation management platform.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition">Demo</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Blessings Tech Soln Cards. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};