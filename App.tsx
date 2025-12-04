import React, { useState, useEffect, useCallback } from 'react';
import { 
  Menu, 
  Smartphone, 
  Gift, 
  RefreshCw, 
  Cpu, 
  X, 
  MessageCircle, 
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Search
} from 'lucide-react';
import { fetchNumbers, fetchSms } from './services/api';
import { analyzeMessage } from './services/geminiService';
import { PhoneNumberRecord, SmsRecord } from './types';

const App: React.FC = () => {
  // State
  const [numbers, setNumbers] = useState<PhoneNumberRecord[]>([]);
  const [filteredNumbers, setFilteredNumbers] = useState<PhoneNumberRecord[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('random');
  const [currentNumber, setCurrentNumber] = useState<PhoneNumberRecord | null>(null);
  
  const [smsList, setSmsList] = useState<SmsRecord[]>([]);
  const [loadingSms, setLoadingSms] = useState<boolean>(false);
  const [loadingNumbers, setLoadingNumbers] = useState<boolean>(true);
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // AI Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [selectedMessage, setSelectedMessage] = useState<string>('');

  // Initial Load
  useEffect(() => {
    loadNumbers();
    loadSms();
  }, []);

  const loadNumbers = async () => {
    setLoadingNumbers(true);
    try {
      const data = await fetchNumbers();
      setNumbers(data);
      setFilteredNumbers(data);
      
      const uniqueCountries = Array.from(new Set(data.map(n => n.countryName))).sort();
      setCountries(uniqueCountries);
      
      // Select a random number initially if available
      if (data.length > 0) {
        const randomNum = data[Math.floor(Math.random() * data.length)];
        setCurrentNumber(randomNum);
      }
    } catch (error) {
      console.error("Error loading numbers", error);
    } finally {
      setLoadingNumbers(false);
    }
  };

  const loadSms = async () => {
    setLoadingSms(true);
    try {
      const data = await fetchSms();
      setSmsList(data);
    } catch (error) {
      console.error("Error loading SMS", error);
    } finally {
      setLoadingSms(false);
    }
  };

  // Handlers
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const country = e.target.value;
    setSelectedCountry(country);
    
    if (country === 'random') {
      setFilteredNumbers(numbers);
    } else {
      setFilteredNumbers(numbers.filter(n => n.countryName === country));
    }
  };

  const handleGenerate = () => {
    if (filteredNumbers.length === 0) return;
    const randomIndex = Math.floor(Math.random() * filteredNumbers.length);
    setCurrentNumber(filteredNumbers[randomIndex]);
  };

  const handleAnalyze = async (message: string) => {
    setSelectedMessage(message);
    setModalOpen(true);
    setAnalyzing(true);
    setAnalysisResult('');
    
    try {
      const result = await analyzeMessage(message);
      setAnalysisResult(result);
    } catch (error) {
      setAnalysisResult("Error: Ensure API_KEY is set in your environment variables to use AI features.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <header className="relative flex justify-between items-center py-6 border-b border-[#004d26] gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-[#00ff99] blur-md opacity-20 rounded-full"></div>
              <img 
                src="https://i.ibb.co/PzMRkkd6/image-search-1764595893332.png" 
                alt="Logo" 
                className="relative h-14 w-14 rounded-full border-2 border-[#004d26] shadow-[0_0_15px_rgba(0,255,153,0.3)]"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black italic tracking-wider text-[#00ff99] premium-title">
              POWER OTP ZONE
            </h1>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="font-semibold text-gray-300 hover:text-[#00ff99] transition duration-200">Home</a>
            <a 
              href="https://wa.me/966593008766" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-2 font-semibold text-gray-300 hover:text-[#00ff99] transition duration-200"
            >
              <MessageCircle size={18} />
              Contact
            </a>
            <a 
              href="https://whatsapp.com/channel/0029Vb69lrN65yDCBxOW63v" 
              target="_blank" 
              rel="noreferrer"
              className="px-4 py-2 bg-gradient-to-r from-[#00ff99] to-[#008b45] text-black font-bold rounded-lg shadow-[0_0_10px_rgba(0,255,153,0.4)] hover:shadow-[0_0_20px_rgba(0,255,153,0.6)] transform hover:-translate-y-0.5 transition duration-200 flex items-center gap-2"
            >
              <ExternalLink size={18} />
              Join Channel
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-gray-300 hover:text-[#00ff99]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu size={28} />
          </button>

          {/* Mobile Nav Dropdown */}
          {mobileMenuOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-[#121212] border border-[#004d26] rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col">
              <a href="#" className="p-4 hover:bg-[#1a1a1a] text-gray-300 border-b border-[#004d26]/30">Home</a>
              <a href="https://wa.me/966593008766" target="_blank" rel="noreferrer" className="p-4 hover:bg-[#1a1a1a] text-gray-300 border-b border-[#004d26]/30 flex items-center gap-2">
                <MessageCircle size={16} /> Contact
              </a>
              <a href="https://whatsapp.com/channel/0029Vb69lrN65yDCBxOW63v" target="_blank" rel="noreferrer" className="p-4 hover:bg-[#1a1a1a] text-[#00ff99] font-bold flex items-center gap-2">
                <ExternalLink size={16} /> Join Channel
              </a>
            </div>
          )}
        </header>

        {/* Controls Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Country Select */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff99] to-[#008b45] rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-200"></div>
            <select 
              value={selectedCountry}
              onChange={handleCountryChange}
              className="relative w-full bg-[#121212] border border-[#004d26] text-gray-200 text-sm rounded-lg focus:ring-[#00ff99] focus:border-[#00ff99] block p-3 appearance-none cursor-pointer outline-none"
            >
              <option value="random">🌍 Select Country (All)</option>
              {countries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 col-span-1 lg:col-span-2">
             <button 
              onClick={handleGenerate}
              disabled={loadingNumbers}
              className="group relative px-6 py-3 bg-[#121212] text-white font-bold rounded-lg border border-[#004d26] hover:border-[#00ff99] transition-all duration-300 disabled:opacity-50 overflow-hidden"
            >
              <div className="absolute inset-0 w-0 bg-gradient-to-r from-[#00ff99]/20 to-transparent transition-all duration-[250ms] ease-out group-hover:w-full"></div>
              <div className="relative flex items-center justify-center gap-2">
                <Gift size={18} className="text-[#00ff99]" />
                Generate Number
              </div>
            </button>

            <button 
              onClick={loadSms}
              disabled={loadingSms}
              className="relative px-6 py-3 bg-gradient-to-r from-[#00ff99] to-[#008b45] text-black font-bold rounded-lg shadow-[0_0_15px_rgba(0,255,153,0.3)] hover:shadow-[0_0_25px_rgba(0,255,153,0.5)] transform hover:-translate-y-0.5 transition duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-2"
            >
              <RefreshCw size={18} className={loadingSms ? "animate-spin" : ""} />
              {loadingSms ? "Refreshing..." : "Refresh SMS"}
            </button>
          </div>
        </div>

        {/* Number Display Card */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff99] to-[#008b45] rounded-xl blur opacity-30 group-hover:opacity-50 transition duration-500"></div>
          <div className="relative bg-[#121212] border border-[#004d26] border-t-4 border-t-[#00ff99] rounded-xl p-8 flex flex-col items-center justify-center min-h-[160px] shadow-2xl">
            <h2 className="text-gray-400 font-semibold mb-4 flex items-center gap-2 uppercase tracking-widest text-sm">
              <Smartphone size={18} className="text-[#00ff99]" /> 
              Selected Number
            </h2>
            
            {loadingNumbers ? (
               <div className="animate-pulse flex flex-col items-center gap-2">
                 <div className="h-4 w-24 bg-[#1a1a1a] rounded"></div>
                 <div className="h-10 w-48 bg-[#1a1a1a] rounded"></div>
               </div>
            ) : currentNumber ? (
              <div className="text-center">
                 <span className="block text-gray-500 font-medium mb-1">{currentNumber.countryName}</span>
                 <p className="text-4xl sm:text-5xl md:text-6xl font-mono font-bold text-[#00ff99] drop-shadow-[0_0_10px_rgba(0,255,153,0.3)] tracking-tight">
                   {currentNumber.number}
                 </p>
              </div>
            ) : (
              <p className="text-red-500 font-mono">No numbers available for this selection.</p>
            )}
          </div>
        </div>

        {/* SMS Table Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-200 flex items-center gap-3">
              <span className="w-2 h-8 bg-[#00ff99] rounded-full"></span>
              Recent OTP Feed
            </h2>
            <span className="text-xs font-mono text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20">
              Live Monitor
            </span>
          </div>

          <div className="bg-[#121212] rounded-xl border border-[#004d26] shadow-xl overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar max-h-[800px]">
              <table className="min-w-full divide-y divide-[#004d26]">
                <thead className="bg-[#1a1a1a] sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Time</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Number</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">Service</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Message</th>
                    <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">AI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#004d26] bg-[#121212]">
                  {loadingSms ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        <RefreshCw size={32} className="animate-spin mx-auto mb-2 text-[#00ff99]" />
                        Loading incoming messages...
                      </td>
                    </tr>
                  ) : smsList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        No messages found recently.
                      </td>
                    </tr>
                  ) : (
                    smsList.map((sms, idx) => (
                      <tr key={idx} className="hover:bg-[#1a1a1a] transition duration-150 group">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell font-mono">
                          {sms.timestamp}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-xs text-[#00ff99] font-bold">{sms.country}</span>
                            <span className="text-sm text-gray-300 font-mono">{sms.maskedPhone}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 hidden md:table-cell">
                          {sms.service === 'Unknown' ? <span className="text-gray-600">-</span> : sms.service}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300 relative">
                           <div className="max-h-20 overflow-y-auto custom-scrollbar">
                             {sms.message}
                           </div>
                           {sms.otpCode && (
                             <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#00ff99]/10 text-[#00ff99] border border-[#00ff99]/30">
                               Code: {sms.otpCode}
                             </div>
                           )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button 
                            onClick={() => handleAnalyze(sms.message)}
                            className="p-2 bg-[#1a1a1a] text-[#00ff99] rounded-lg border border-[#004d26] hover:border-[#00ff99] hover:shadow-[0_0_10px_rgba(0,255,153,0.3)] transition-all hover:scale-110"
                            title="Analyze with AI"
                          >
                            <Cpu size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* AI Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" onClick={() => setModalOpen(false)}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm"></div>
          <div 
            className="relative bg-[#121212] w-full max-w-lg rounded-2xl border border-[#00ff99] border-t-4 shadow-[0_0_50px_rgba(0,255,153,0.2)] p-6 overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-[#00ff99] flex items-center gap-2">
                 <Cpu size={24} /> AI Analysis
               </h3>
               <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white transition">
                 <X size={24} />
               </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1 block">Original Message</label>
                <div className="bg-[#1a1a1a] p-4 rounded-lg text-gray-300 text-sm border border-[#004d26]">
                  {selectedMessage}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1 block">Gemini Intelligence</label>
                <div className="bg-[#1a1a1a] p-4 rounded-lg min-h-[120px] border border-[#004d26] relative">
                  {analyzing ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#00ff99]">
                      <Cpu size={32} className="animate-spin mb-2" />
                      <span className="text-xs font-mono animate-pulse">Processing Neural Check...</span>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                      {analysisResult}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {!process.env.API_KEY && (
               <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg flex items-start gap-3">
                 <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5" />
                 <p className="text-xs text-red-200">
                   <strong>System Alert:</strong> Environment variable <code>API_KEY</code> is missing. AI analysis will fail. Please configure your deployment environment.
                 </p>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
