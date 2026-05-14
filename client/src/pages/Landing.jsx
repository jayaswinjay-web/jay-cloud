import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  Cloud, Shield, Zap, Users, Download, FolderOpen, 
  Lock, Globe, Check, ChevronRight, Upload, FileText,
  Image, HardDrive, Star, ArrowRight, Menu, X
} from 'lucide-react'
import { useState } from 'react'

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 }
}

const features = [
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Your files are encrypted at rest and in transit with AES-256 encryption. Only you have access.'
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Upload and download speeds that won\'t slow you down. Optimized for performance.'
  },
  {
    icon: Globe,
    title: 'Access Anywhere',
    description: 'Access your files from any device, anywhere in the world. Web, mobile, and desktop.'
  },
  {
    icon: FolderOpen,
    title: 'Smart Organization',
    description: 'Create folders, organize files, and find what you need with powerful search.'
  },
  {
    icon: Download,
    title: 'Easy Sharing',
    description: 'Share files with anyone via secure links. Set expiration dates and permissions.'
  },
  {
    icon: HardDrive,
    title: 'Reliable Storage',
    description: 'Your data is replicated across multiple servers. Never lose a file again.'
  }
]

const pricingPlans = [
  {
    name: 'Free Tier',
    price: '0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      '15 GB Cloud Storage',
      'Unlimited file uploads',
      'File sharing & links',
      'Folder organization',
      'Email support',
      'Basic security'
    ],
    notIncluded: [
      'Priority support',
      'Advanced features'
    ],
    cta: 'Get Started',
    popular: false
  },
  {
    name: 'Premium',
    price: '10',
    period: 'per GB/month',
    description: 'For power users and businesses',
    features: [
      'Unlimited storage (pay per GB)',
      'Unlimited file uploads',
      'Advanced sharing options',
      'Priority email support',
      'Maximum security',
      'API access',
      'Team collaboration'
    ],
    notIncluded: [],
    cta: 'Contact Sales',
    popular: true
  }
]

const faqs = [
  {
    question: 'How does the free 15 GB storage work?',
    answer: 'When you sign up and your account is approved, you automatically get 15 GB of cloud storage for free, forever. There are no hidden fees or time limits.'
  },
  {
    question: 'How do I upgrade to premium?',
    answer: 'Contact our sales team or upgrade through your dashboard. You only pay for the storage you use at just 10 INR per GB per month.'
  },
  {
    question: 'Is my data secure?',
    answer: 'Absolutely. We use AES-256 encryption for all files, both at rest and in transit. Your data is stored in secure data centers with redundancy.'
  },
  {
    question: 'What file types can I upload?',
    answer: 'You can upload virtually any file type - documents, photos, videos, music, archives, and more. Maximum file size is 500 MB per file.'
  },
  {
    question: 'Can I share files with others?',
    answer: 'Yes! Generate secure share links with optional expiration dates. You control who can access your shared files.'
  },
  {
    question: 'How do I get approved for an account?',
    answer: 'Sign up and your request will be reviewed by our team. Most approvals happen within 24 hours. Check your email for status updates.'
  }
]

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <Cloud className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold">JAY<span className="text-primary">Cloud</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-slate-300 hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="text-slate-300 hover:text-white transition-colors">Pricing</a>
              <a href="#faq" className="text-slate-300 hover:text-white transition-colors">FAQ</a>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <Link to="/login" className="btn btn-ghost">Sign In</Link>
              <Link to="/register" className="btn btn-primary">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <button 
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="md:hidden glass border-t border-dark-700"
          >
            <div className="px-4 py-4 space-y-4">
              <a href="#features" className="block text-slate-300 hover:text-white">Features</a>
              <a href="#pricing" className="block text-slate-300 hover:text-white">Pricing</a>
              <a href="#faq" className="block text-slate-300 hover:text-white">FAQ</a>
              <div className="flex flex-col gap-3 pt-4 border-t border-dark-700">
                <Link to="/login" className="btn btn-secondary w-full">Sign In</Link>
                <Link to="/register" className="btn btn-primary w-full">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                Now with 15 GB Free Storage
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              Your Files,{' '}
              <span className="gradient-text">Secure</span>{' '}
              & <span className="gradient-text">Accessible</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto"
            >
              Store, share, and access your files from anywhere. JAY Cloud provides enterprise-grade security with an intuitive interface that makes cloud storage effortless.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/register" className="btn btn-primary text-lg px-8 py-4">
                Start Free Today <ChevronRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn btn-secondary text-lg px-8 py-4">
                Learn More
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-12 flex items-center justify-center gap-8 text-slate-500 text-sm"
            >
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-success" /> No credit card required
              </span>
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4 text-success" /> 15 GB free forever
              </span>
            </motion.div>
          </div>

          {/* Floating File Cards */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative mt-20"
          >
            <div className="relative max-w-5xl mx-auto">
              {/* Main Dashboard Preview */}
              <div className="card p-6 shadow-2xl shadow-primary/10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 rounded-full bg-error"></div>
                  <div className="w-3 h-3 rounded-full bg-warning"></div>
                  <div className="w-3 h-3 rounded-full bg-success"></div>
                </div>
                
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {[
                    { icon: Image, name: 'Photos', count: '234 files', color: 'text-pink-500' },
                    { icon: FileText, name: 'Documents', count: '89 files', color: 'text-blue-500' },
                    { icon: Download, name: 'Downloads', count: '156 files', color: 'text-green-500' },
                    { icon: FolderOpen, name: 'Projects', count: '12 folders', color: 'text-yellow-500' },
                  ].map((item, i) => (
                    <div key={i} className="bg-dark-700/50 rounded-xl p-4 text-center hover:bg-dark-700 transition-colors cursor-pointer">
                      <item.icon className={`w-8 h-8 mx-auto mb-2 ${item.color}`} />
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.count}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-4 p-4 bg-dark-700/30 rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Drop files here or click to upload</p>
                    <p className="text-sm text-slate-500">Maximum file size: 500 MB</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold gradient-text">8.2 GB</p>
                    <p className="text-xs text-slate-500">of 15 GB used</p>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div
                className="absolute -top-6 -left-6 w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-lg"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Shield className="w-12 h-12 text-white" />
              </motion.div>

              <motion.div
                className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-accent to-primary rounded-2xl flex items-center justify-center shadow-lg"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Zap className="w-10 h-10 text-white" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium">FEATURES</span>
            <h2 className="text-4xl font-bold mt-2 mb-4">Everything you need</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              JAY Cloud combines powerful features with an intuitive interface to give you the best cloud storage experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6 hover:border-primary/50 transition-colors group"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium">HOW IT WORKS</span>
            <h2 className="text-4xl font-bold mt-2 mb-4">Get started in minutes</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Create Your Account',
                description: 'Sign up with your email or Google account. Your account will be approved within 24 hours.'
              },
              {
                step: '02',
                title: 'Start Uploading',
                description: 'Once approved, drag and drop files or click to upload. Organize with folders.'
              },
              {
                step: '03',
                title: 'Access Anywhere',
                description: 'Access your files from any device. Share with others or generate secure download links.'
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative text-center"
              >
                <div className="text-8xl font-bold text-dark-700 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-400">{item.description}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-16 left-[60%] w-[80%] border-t-2 border-dashed border-dark-600"></div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium">PRICING</span>
            <h2 className="text-4xl font-bold mt-2 mb-4">Simple, transparent pricing</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Start free with 15 GB storage. Upgrade only when you need more space.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className={`card p-8 ${plan.popular ? 'border-primary ring-2 ring-primary/20' : ''}`}
              >
                {plan.popular && (
                  <span className="inline-block px-3 py-1 bg-primary/20 text-primary text-sm font-medium rounded-full mb-4">
                    Most Popular
                  </span>
                )}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-slate-400 mb-6">{plan.description}</p>
                
                <div className="mb-6">
                  <span className="text-5xl font-bold">₹{plan.price}</span>
                  <span className="text-slate-400 ml-2">/{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-success flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                  {plan.notIncluded.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3 text-slate-600">
                      <X className="w-5 h-5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link 
                  to="/register" 
                  className={`btn w-full ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-dark-800/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium">FAQ</span>
            <h2 className="text-4xl font-bold mt-2 mb-4">Frequently asked questions</h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full p-6 text-left flex items-center justify-between"
                >
                  <span className="font-semibold text-lg">{faq.question}</span>
                  <ChevronRight className={`w-5 h-5 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-slate-400">
                    {faq.answer}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="card p-12 text-center bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 border-primary/30"
          >
            <h2 className="text-4xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              Join thousands of users who trust JAY Cloud for their storage needs. Get 15 GB free, forever.
            </p>
            <Link to="/register" className="btn btn-primary text-lg px-8 py-4 inline-flex">
              Create Free Account <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Cloud className="w-6 h-6 text-primary" />
              <span className="font-bold">JAY<span className="text-primary">Cloud</span></span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            </div>

            <p className="text-sm text-slate-500">
              © 2024 JAY Cloud. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
