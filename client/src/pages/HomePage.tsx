import React from 'react';
import { useLocation } from 'wouter';
import { ArrowRight, Lock, Zap, Shield, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Lock,
      title: 'Bank-Level Security',
      description: 'Your money is protected with 256-bit encryption and advanced security protocols.',
    },
    {
      icon: Zap,
      title: 'Instant Transfers',
      description: 'Send money to other accounts instantly with real-time balance updates.',
    },
    {
      icon: Shield,
      title: 'Fraud Protection',
      description: 'Advanced monitoring and alerts keep your accounts safe from unauthorized access.',
    },
    {
      icon: TrendingUp,
      title: 'Smart Insights',
      description: 'Track your spending and get personalized recommendations to save more.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-blue-600 to-secondary text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-primary/80 backdrop-blur-md z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold">FinFlow</div>
          <div className="flex gap-4">
            <button
              onClick={() => setLocation('/login')}
              className="px-6 py-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => setLocation('/signup')}
              className="px-6 py-2 rounded-lg bg-white text-primary font-semibold hover:bg-gray-100 transition-colors"
            >
              Sign Up
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section
        className="pt-32 pb-20 px-4 sm:px-6 lg:px-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div className="text-center mb-12" variants={itemVariants}>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Modern Banking, Reimagined
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Experience the future of banking with FinFlow. Fast, secure, and designed for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setLocation('/signup')}
                className="px-8 py-4 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
              >
                Get Started <ArrowRight size={20} />
              </button>
              <button
                onClick={() => setLocation('/login')}
                className="px-8 py-4 border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition-colors"
              >
                Already have an account?
              </button>
            </div>
          </motion.div>

          {/* Demo Card */}
          <motion.div
            className="mt-16 max-w-2xl mx-auto bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20"
            variants={itemVariants}
          >
            <div className="bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl p-8 text-gray-900 mb-6">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <p className="text-sm opacity-75">Card Number</p>
                  <p className="text-xl font-mono tracking-widest">•••• •••• •••• 4532</p>
                </div>
                <div className="text-2xl font-bold">VISA</div>
              </div>
              <div className="flex justify-between">
                <div>
                  <p className="text-xs opacity-75">Card Holder</p>
                  <p className="font-semibold">John Anderson</p>
                </div>
                <div>
                  <p className="text-xs opacity-75">Expires</p>
                  <p className="font-semibold">12/26</p>
                </div>
              </div>
            </div>
            <p className="text-center text-sm text-blue-100">
              Demo credentials available after signing up
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section
        className="py-20 px-4 sm:px-6 lg:px-8 bg-black/20"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto">
          <motion.h2 className="text-4xl font-bold text-center mb-16" variants={itemVariants}>
            Why Choose FinFlow?
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all hover:bg-white/20"
                  variants={itemVariants}
                >
                  <Icon className="w-12 h-12 mb-4 text-cyan-400" />
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-blue-100">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="py-20 px-4 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 className="text-4xl font-bold mb-6" variants={itemVariants}>
            Ready to get started?
          </motion.h2>
          <motion.p className="text-xl text-blue-100 mb-8" variants={itemVariants}>
            Join thousands of users who trust FinFlow for their banking needs.
          </motion.p>
          <motion.button
            onClick={() => setLocation('/signup')}
            className="px-8 py-4 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors inline-flex items-center gap-2"
            variants={itemVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Create Account <ArrowRight size={20} />
          </motion.button>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center text-blue-100">
          <p>&copy; 2024 FinFlow Banking. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
