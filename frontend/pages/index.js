import Link from 'next/link';
import {
  motion,
  AnimatePresence,
} from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ChatBubbleLeftRightIcon,
  CpuChipIcon,
  ChartBarIcon,
  BuildingStorefrontIcon,
  CheckCircleIcon,
  SparklesIcon,
  PresentationChartLineIcon,
  GlobeAltIcon,
  RocketLaunchIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  UserGroupIcon,
  BookOpenIcon,
  ClockIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  ShieldCheckIcon,
  BoltIcon,
  ArrowTrendingUpIcon,
  HeartIcon,
  ArrowRightIcon,
  MegaphoneIcon,
  UsersIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { Button } from '../components/ui/Button';
import dynamic from 'next/dynamic';

// Dynamically import Ballpit to avoid SSR issues with Three.js
const Ballpit = dynamic(() => import('../components/ui/Ballpit'), { ssr: false });

const megaMenuData = {
  products: [
    { title: "WhatsApp Marketing", desc: "Automate conversations, broadcast campaigns, and drive sales via WhatsApp", icon: ChatBubbleLeftRightIcon, color: "text-green-600", bg: "bg-green-50" },
    { title: "Lead Management System", desc: "Capture, nurture, and convert leads with an intelligent CRM pipeline", icon: BoltIcon, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Smart Catalog", desc: "Share rich media catalogs and track exactly what your buyers are viewing", icon: BuildingStorefrontIcon, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "AI Lead Scoring", desc: "Automatically rank leads based on engagement and buying intent", icon: CpuChipIcon, color: "text-indigo-600", bg: "bg-indigo-50" },
  ],
  useCases: {
    industries: [
      { title: "Real Estate", desc: "Automate property listings and lead follow-ups", icon: BuildingOfficeIcon },
      { title: "Tech Startups", desc: "Scale your user acquisition and onboarding flows", icon: RocketLaunchIcon },
      { title: "Healthcare", desc: "Manage patient inquiries and appointment scheduling", icon: ShieldCheckIcon },
      { title: "Retail", desc: "Drive repeat purchases with personalized WhatsApp offers", icon: BuildingStorefrontIcon },
    ],
    activities: [
      { title: "Lead Generation", desc: "Capture leads instantly from ads directly into WhatsApp", icon: BoltIcon },
      { title: "Sales Automation", desc: "Automate your sales pipeline and smart follow-ups", icon: ArrowTrendingUpIcon },
      { title: "Customer Success", desc: "Provide 24/7 automated support and proactive updates", icon: HeartIcon },
    ]
  }
};

function NavDropdown({ title, children, isOpen, onMouseEnter, onMouseLeave }) {
  return (
    <div className="relative h-full flex items-center" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <button className={`flex items-center space-x-1 h-full text-[15px] font-medium transition-colors ${isOpen ? 'text-blue-600' : 'text-slate-600 hover:text-blue-600'}`}>
        <span>{title}</span>
        <ChevronDownIcon className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-[80%] left-0 w-[640px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 p-8 z-[110]"
            >
              {children}
            </motion.div>
            <div className="absolute top-full left-0 w-full h-8 z-[105]"></div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: ChatBubbleLeftRightIcon,
      title: "WhatsApp Automation",
      desc: "Instant responses. Automated broadcast campaigns. Smart follow-ups. Never lose a lead to delay again.",
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      icon: CpuChipIcon,
      title: "AI Lead Scoring",
      desc: "Our neural engine ranks leads by intent, matching buyers to properties or products with hyper-precision.",
      color: "text-indigo-600",
      bg: "bg-indigo-50"
    },
    {
      icon: BoltIcon,
      title: "Intelligent LMS",
      desc: "A powerful Lead Management System that centralizes your pipeline, tracking every interaction effortlessly.",
      color: "text-blue-600",
      bg: "bg-blue-50"
    }
  ];

  const partners = [
    { name: 'Client 1', logo: '/clients-logo/1645074813775.jpeg' },
    { name: 'Askiy', logo: '/clients-logo/Askiy-logo-revised.png' },
    { name: 'Nivesh Sarthi', logo: '/clients-logo/NIVESH-SARTHI.png.webp' },
    { name: 'Z', logo: '/clients-logo/Z.jpg' },
    { name: 'Fin Tara', logo: '/clients-logo/fin-tara-logo.jpg' },
    { name: 'Synditech', logo: '/clients-logo/synditech (1).jpg' },
    { name: 'Webmistry', logo: '/clients-logo/webmistry.png' }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-poppins selection:bg-blue-100 overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-300 h-20 flex items-center ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between h-full">
          <div className="flex items-center space-x-12 h-full">
            <Link href="/" className="flex items-center space-x-2">
              <img src="/logo.svg" alt="RealNext" className="h-12 md:h-16 w-auto transform transition-transform hover:scale-105" />
            </Link>

            <div className="hidden lg:flex items-center space-x-8 h-full">
              <NavDropdown
                title="Products"
                isOpen={activeDropdown === 'products'}
                onMouseEnter={() => setActiveDropdown('products')}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {megaMenuData.products.map((p, i) => (
                    <Link key={i} href={`/products/${p.title.toLowerCase().replace(/ /g, '-')}`} className="flex items-start space-x-4 group p-2 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className={`h-10 w-10 flex-shrink-0 rounded-lg flex items-center justify-center ${p.bg} ${p.color}`}>
                        <p.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[14px] font-medium text-slate-900 group-hover:text-primary transition-colors">{p.title}</div>
                        <div className="text-[12px] text-slate-500 leading-snug mt-0.5 font-normal">{p.desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </NavDropdown>

              <NavDropdown
                title="Use Cases"
                isOpen={activeDropdown === 'usecases'}
                onMouseEnter={() => setActiveDropdown('usecases')}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <div className="grid grid-cols-2 gap-10">
                  <div>
                    <div className="text-[12px] font-medium text-slate-400 mb-6">By industry</div>
                    <div className="space-y-4">
                      {megaMenuData.useCases.industries.map((ind, i) => (
                        <Link key={i} href={`/industry/${ind.title.toLowerCase().replace(/ /g, '-')}`} className="flex items-center space-x-3 group">
                          <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <ind.icon className="h-4 w-4" />
                          </div>
                          <span className="text-[14px] font-medium text-slate-700 group-hover:text-blue-600 transition-colors">{ind.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-slate-400 mb-6">By activity</div>
                    <div className="space-y-4">
                      {megaMenuData.useCases.activities.map((act, i) => (
                        <Link key={i} href={`/activity/${act.title.toLowerCase().replace(/ /g, '-')}`} className="flex items-center space-x-3 group">
                          <div className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all">
                            <act.icon className="h-4 w-4" />
                          </div>
                          <span className="text-[14px] font-medium text-slate-700 group-hover:text-blue-600 transition-colors">{act.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </NavDropdown>

              <Link href="/pricing" className="text-[15px] font-medium text-slate-600 hover:text-blue-600 transition-colors h-full flex items-center">
                Pricing
              </Link>

              <NavDropdown
                title="Company"
                isOpen={activeDropdown === 'company'}
                onMouseEnter={() => setActiveDropdown('company')}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <div className="grid grid-cols-2 gap-6">
                  {['About Us', 'Careers', 'Contact'].map(item => (
                    <Link key={item} href={`/${item.toLowerCase().replace(/ /g, '-')}`} className="text-[14px] font-medium text-slate-700 hover:text-blue-600 flex items-center space-x-3 group transition-colors">
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-200 group-hover:bg-blue-600"></div>
                      <span>{item}</span>
                    </Link>
                  ))}
                </div>
              </NavDropdown>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/auth/login" className="text-[15px] font-medium text-slate-600 hover:text-blue-600 px-4 py-2 transition-all">
              Login
            </Link>
            <Link href="/auth/register">
              <Button className="bg-primary hover:opacity-90 text-white px-6 py-2.5 rounded-lg font-medium text-[15px] shadow-sm transform hover:translate-y-[-1px] transition-all">
                Get free trial
              </Button>
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-slate-600">
            {isMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 px-6 overflow-hidden bg-slate-50 min-h-[700px] flex items-center">
        {/* Ballpit Background */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
          <div className="w-full h-full absolute inset-0 mask-image-bottom pointer-events-auto">
            <Ballpit
              count={200}
              gravity={0.5}
              friction={0.9975}
              wallBounce={0.95}
              followCursor={true}
              colors={[0x1D7EF2, 0x3b82f6, 0x60a5fa, 0x93c5fd]}
            />
          </div>
        </div>

        {/* Gradient Overlay for Text Readability - Modified to be less aggressive and at the bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent z-0 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[13px] font-medium mb-8 border border-blue-100 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
              <span>New: AI WhatsApp companion</span>
            </div>
            <h1 className="text-6xl lg:text-7xl font-semibold text-slate-900 leading-[1.05] mb-8 tracking-tight drop-shadow-sm">
              Convert leads <br />
              <span className="text-primary italic">on autopilot.</span>
            </h1>
            <p className="text-xl text-slate-600 mb-12 max-w-xl leading-relaxed font-normal bg-white/50 backdrop-blur-sm p-2 rounded-xl">
              RealNext is the ultimate Lead Management System powered by WhatsApp marketing. Automate conversations, score intent, and close deals faster in one unified platform.
            </p>

            <div className="flex flex-wrap gap-5 mb-16">
              <Link href="/auth/register">
                <Button className="bg-primary hover:opacity-90 text-white px-10 py-4 rounded-xl font-medium text-lg shadow-xl shadow-blue-50 transition-all hover:translate-y-[-2px] active:scale-95">
                  Start free trial
                </Button>
              </Link>
              <Button variant="outline" className="border-slate-800 border-2 text-slate-800 hover:bg-slate-50 px-10 py-4 rounded-xl font-medium text-lg transition-all hover:translate-y-[-2px] active:scale-95 bg-white/80 backdrop-blur-md">
                Book a demo
              </Button>
            </div>

            <div className="flex items-center space-x-12 bg-white/60 p-4 rounded-2xl backdrop-blur-md inline-flex border border-white/40 shadow-sm">
              <div className="flex flex-col items-start">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/G2_Logo.svg/2048px-G2_Logo.svg.png" className="h-6 w-auto mb-2 opacity-80" alt="G2" />
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SparklesIcon key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500 drop-shadow-sm" />
                  ))}
                  <span className="text-[13px] font-normal text-slate-600 ml-1">4.9 rating</span>
                </div>
              </div>
              <div className="h-10 w-[1px] bg-slate-300"></div>
              <div className="flex flex-col items-start text-left">
                <div className="text-slate-900 font-medium text-lg leading-none mb-1 drop-shadow-sm">Capterra</div>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <SparklesIcon key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500 drop-shadow-sm" />
                  ))}
                  <span className="text-[13px] font-normal text-slate-600 ml-1">Top rated CRM</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* We keep the inner mockup relatively simple since the background is busy with Ballpit */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative pointer-events-none"
          >
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] border border-white/50 p-5 relative overflow-hidden">
              <div className="bg-slate-900 rounded-t-2xl p-4 flex items-center space-x-3 text-white">
                <div className="h-3 w-3 rounded-full bg-red-500"></div>
                <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                <div className="h-3 w-3 rounded-full bg-green-500"></div>
                <span className="text-xs font-mono ml-4 text-slate-400">realnext_whatsapp_campaign_manager</span>
              </div>
              <div className="bg-slate-50 p-6 rounded-b-2xl border-x border-b border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-sm font-bold text-slate-800">Campaign: Real Estate Expo '26</div>
                    <div className="text-xs text-green-600 font-medium">● Sending sequence...</div>
                  </div>
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <ChatBubbleLeftRightIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-blue-600 text-xs">JD</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-800">John Doe</div>
                        <div className="text-xs text-slate-500">Just viewed "Riverside Villa"</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-medium rounded-full">Hot lead</span>
                  </div>
                  <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 border-dashed relative">
                    <div className="absolute -left-2 -top-2 h-6 w-6 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md">
                      <SparklesIcon className="h-3 w-3" />
                    </div>
                    <div className="text-xs text-slate-600 font-medium ml-4">AI triggered follow-up message:</div>
                    <div className="text-sm text-slate-800 mt-2 font-medium bg-white p-3 rounded-lg shadow-sm">
                      "Hi John, noticed you checking out Riverside Villa! Would you like to schedule a virtual tour this week?"
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -top-6 -right-6 bg-white p-5 rounded-2xl shadow-xl border border-slate-100 z-20 backdrop-blur-md"
            >
              <div className="flex items-center space-x-3 mb-2">
                <MegaphoneIcon className="h-5 w-5 text-purple-500" />
                <span className="text-xs font-medium text-slate-500">Broadcast stats</span>
              </div>
              <div className="text-3xl font-semibold text-slate-800 mb-1">98.4%</div>
              <div className="text-xs font-medium text-green-600">Open rate via WhatsApp</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-20 bg-white border-b border-slate-100 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="md:border-r md:border-slate-300 md:pr-12">
            <h3 className="text-2xl font-semibold text-slate-800 leading-tight">Trusted by 10,000+ <br /> revenue teams</h3>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            {partners.map(p => (
              <img key={p.name} src={p.logo} alt={p.name} className="h-10 md:h-12 w-auto max-w-[140px] object-contain" />
            ))}
          </div>
        </div>
      </section>

      {/* Features Deep Dive */}
      <section id="products" className="py-32 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-semibold text-slate-900 mb-6 tracking-tight">Built to accelerate revenue.</h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">Stop letting opportunities slip through the cracks. Everything you need to capture, nurture, and close leads directly through WhatsApp, organized in one powerful platform.</p>
          </div>

          <div className="space-y-32">
            {/* Feature 1: AI Lead Scoring */}
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1">
                <div className="inline-flex items-center space-x-2 text-indigo-600 font-medium mb-6 bg-indigo-50 px-4 py-1.5 rounded-full text-sm border border-indigo-100 shadow-sm">
                  <CpuChipIcon className="h-4 w-4" />
                  <span>AI lead scoring</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-6 leading-tight">Focus on the leads that are <span className="text-primary">ready to buy.</span></h3>
                <p className="text-slate-600 text-lg leading-relaxed mb-8">Our neural engine analyzes every interaction—from message response times to catalog views—and automatically ranks leads by their exact intent. Send your best closers only to the hottest prospects.</p>
                <ul className="space-y-4">
                  {['Predictive buying models', 'Automated routing to top agents', 'Real-time pipeline value adjustment'].map((item, i) => (
                    <li key={i} className="flex items-center space-x-3 text-slate-700 font-medium">
                      <CheckCircleIcon className="h-6 w-6 text-indigo-500 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="order-1 lg:order-2 bg-indigo-50/50 p-8 rounded-3xl border border-indigo-100 relative">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 relative overflow-hidden transform hover:-translate-y-2 transition-transform duration-500">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-full -z-10 blur-2xl"></div>
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <div className="text-[12px] font-medium text-slate-400 mb-1">Lead score</div>
                      <div className="flex items-end space-x-2">
                        <span className="text-4xl font-semibold text-primary">94</span>
                        <span className="text-sm font-normal text-green-500 mb-1">+12 this week</span>
                      </div>
                    </div>
                    <div className="h-12 w-12 bg-indigo-50 items-center justify-center flex rounded-full text-indigo-600 shadow-sm border border-indigo-100">
                      <SparklesIcon className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-sm font-medium text-slate-700 w-2/3">Viewed "Riverside Villa" PDF</span>
                      <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-md shadow-sm">+15 pts</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-sm font-medium text-slate-700 w-2/3">Replied to WhatsApp campaign</span>
                      <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-md shadow-sm">+20 pts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: WhatsApp Automation */}
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="bg-green-50/50 p-8 rounded-3xl border border-green-100">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 flex flex-col h-[350px] relative overflow-hidden transform hover:-translate-y-2 transition-transform duration-500">
                  <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
                  <div className="flex-1 overflow-hidden flex flex-col justify-end space-y-4 pb-4">
                    <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-sm shadow-sm self-start max-w-[85%] border border-slate-200">
                      <p className="text-sm text-slate-800">Hi Sarah! 🌟 Ready to see how TrueNorth can scale your sales?</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <div className="bg-white shadow-sm px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">Yes, let's talk</div>
                        <div className="bg-white shadow-sm px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">Send me a demo</div>
                      </div>
                    </div>
                    <div className="bg-[#DCF8C6] p-3 rounded-2xl rounded-tr-sm shadow-sm self-end max-w-[85%] border border-[#cbeaa0]">
                      <p className="text-sm text-green-900">Yes, let's talk</p>
                    </div>
                    <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-sm shadow-sm self-start max-w-[85%] flex items-center space-x-3 border border-slate-200">
                      <div className="h-8 w-8 bg-green-500 shadow-md rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"><BoltIcon className="h-4 w-4" /></div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">Automated Action</p>
                        <p className="text-sm font-bold text-slate-800">Booking link sent to user.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="inline-flex items-center space-x-2 text-green-600 font-medium mb-6 bg-green-50 px-4 py-1.5 rounded-full text-sm border border-green-100 shadow-sm">
                  <ChatBubbleLeftRightIcon className="h-4 w-4" />
                  <span>WhatsApp automation</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-6 leading-tight">Instant responses. <br /><span className="text-green-600">Zero drop-offs.</span></h3>
                <p className="text-slate-600 text-lg leading-relaxed mb-8">Set up complex conversational flows without writing a single line of code. From initial lead capture to proactive follow-ups, your business runs 24/7 on the world's most popular messaging app.</p>
                <div className="grid grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <div>
                    <div className="text-3xl font-semibold text-slate-900 mb-1">5x</div>
                    <div className="text-sm font-normal text-slate-500">Higher conversion rate vs email</div>
                  </div>
                  <div>
                    <div className="text-3xl font-semibold text-slate-900 mb-1">&lt;1m</div>
                    <div className="text-sm font-normal text-slate-500">Average response time</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 3: Intelligent LMS */}
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1">
                <div className="inline-flex items-center space-x-2 text-primary font-medium mb-6 bg-blue-50 px-4 py-1.5 rounded-full text-sm border border-blue-100 shadow-sm">
                  <ChartBarIcon className="h-4 w-4" />
                  <span>Intelligent LMS</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-6 leading-tight">Your entire revenue pipeline <span className="text-primary italic">crystal clear.</span></h3>
                <p className="text-slate-600 text-lg leading-relaxed mb-8 font-normal">A powerful Lead Management System that centralizes your pipeline. Track every single WhatsApp interaction natively inside the CRM so your sales reps never have to guess where a deal stands.</p>
                <Button className="bg-primary hover:opacity-90 text-white px-8 py-4 rounded-xl font-medium shadow-sm text-lg transition-transform hover:-translate-y-1">
                  Explore LMS features
                </Button>
              </div>
              <div className="order-1 lg:order-2 bg-blue-50/50 p-8 rounded-3xl border border-blue-100">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 h-[350px] flex flex-col transform hover:-translate-y-2 transition-transform duration-500">
                  <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100">
                    <span className="font-medium text-slate-800">Q3 Pipeline overview</span>
                    <span className="px-3 py-1 bg-slate-50 text-slate-500 border border-slate-100 shadow-sm rounded-lg text-xs font-medium">This quarter</span>
                  </div>
                  <div className="flex-1 flex items-end justify-between space-x-3">
                    {[40, 70, 45, 90, 60, 100, 80].map((height, idx) => (
                      <div key={idx} className="w-full bg-slate-100 rounded-t-lg relative group overflow-hidden">
                        <div style={{ height: `${height}%` }} className="absolute bottom-0 w-full bg-blue-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)] rounded-t-lg transition-all duration-500 group-hover:bg-blue-600"></div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-6 text-sm font-bold text-slate-400">
                    <span>Leads Generated</span>
                    <span className="text-slate-800 flex items-center"><span className="h-2 w-2 rounded-full bg-blue-500 mr-2"></span>Deals Won</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simplified Pricing Teaser */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="bg-blue-600 rounded-[2.5rem] p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden">

            {/* Simple Background Accent */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply opacity-50 transform translate-x-1/3 -translate-y-1/3"></div>

            <div className="relative z-10 md:w-3/5">
              <div className="inline-flex items-center space-x-2 text-blue-100 font-medium mb-6 bg-blue-700/50 px-4 py-1.5 rounded-full text-[12px] border border-blue-500/30">
                <CurrencyDollarIcon className="h-4 w-4" />
                <span>Simple pricing</span>
              </div>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold mb-6 tracking-tight text-white leading-[1.05]">
                One platform. <br />
                Infinite ROI.
              </h2>
              <p className="text-blue-100 text-lg mb-10 max-w-lg leading-relaxed font-normal">
                Stop paying for fragmented tools. Our all-in-one WMS and Lead Management System pays for itself with your first closed deal. No hidden fees.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <Link href="/pricing">
                  <Button className="bg-white hover:bg-slate-50 text-blue-600 px-8 py-4 rounded-xl font-bold text-lg transition-transform hover:-translate-y-1 shadow-xl">
                    View Pricing Tiers
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative z-10 md:w-2/5 w-full max-w-sm">
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-slate-900 transform hover:-translate-y-2 transition-transform duration-300">
                <div className="text-slate-400 text-[12px] font-medium mb-2">Starting at</div>
                <div className="flex items-baseline mb-6 space-x-1">
                  <span className="text-6xl font-semibold text-slate-900">$49</span>
                  <span className="text-slate-500 font-normal text-lg">/mo</span>
                </div>

                <ul className="space-y-4 mb-8">
                  {['1,000 WhatsApp conversations', 'Basic LMS pipeline', 'Smart catalogs'].map((feat, i) => (
                    <li key={i} className="flex items-center text-slate-700 text-sm font-normal">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="pt-6 border-t border-slate-100 border-dashed">
                  <div className="text-xs text-slate-400 font-normal text-center">Cancel anytime. Free 14-day trial.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-32 bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-semibold mb-10 tracking-tight leading-tight">
            The high-octane engine for <br /> sales dominance.
          </h2>
          <p className="text-slate-400 text-lg mb-12 max-w-2xl mx-auto font-normal">
            Automate your workflow, analyze your performance, and scale your business with RealNext's intelligent LMS.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/auth/register">
              <Button className="bg-primary hover:opacity-90 text-white px-10 py-4 rounded-xl text-lg font-medium transition-all hover:scale-105 shadow-sm">
                Start free trial
              </Button>
            </Link>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 px-10 py-4 rounded-xl text-lg font-medium hover:scale-105">
              Book a demo
            </Button>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="py-20 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2 lg:col-span-2">
              <Link href="/" className="mb-8 inline-block">
                <img src="/logo.svg" alt="RealNext" className="h-10 w-auto" />
              </Link>
              <p className="text-slate-500 max-w-xs leading-relaxed mb-8">
                The world's most intelligent Lead Management System powered by automated WhatsApp interactions.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-6">Product</h4>
              <ul className="space-y-4 text-sm font-normal text-slate-500">
                <li><Link href="/products/whatsapp-marketing" className="hover:text-primary transition-colors">WhatsApp marketing</Link></li>
                <li><Link href="/products/lead-management-system" className="hover:text-primary transition-colors">LMS platform</Link></li>
                <li><Link href="/products/smart-catalog" className="hover:text-primary transition-colors">Smart catalog</Link></li>
                <li><Link href="/products/ai-lead-scoring" className="hover:text-primary transition-colors">AI scoring</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-6">Company</h4>
              <ul className="space-y-4 text-sm font-normal text-slate-500">
                <li><Link href="/about-us" className="hover:text-primary transition-colors">About us</Link></li>
                <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-slate-900 mb-6">Resources</h4>
              <ul className="space-y-4 text-sm font-normal text-slate-500">
                <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">API docs</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Support</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8">
            <span className="text-slate-400 text-sm font-normal">© 2026 RealNext. All rights reserved. Made for high performance teams.</span>
            <div className="flex items-center space-x-8 text-sm font-normal text-slate-500">
              <a href="#" className="hover:text-primary transition-colors">Privacy policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of service</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Chat Button */}
      <div className="fixed bottom-8 right-8 z-[100]">
        <button className="h-16 w-16 bg-primary text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
          <ChatBubbleLeftRightIcon className="h-8 w-8" />
        </button>
      </div>

      {/* CSS for custom mask if needed for the ballpit specifically */}
      <style jsx global>{`
        .mask-image-bottom {
            -webkit-mask-image: linear-gradient(to bottom, black 50%, transparent 100%);
            mask-image: linear-gradient(to bottom, black 50%, transparent 100%);
        }
      `}</style>
    </div>
  );
}
