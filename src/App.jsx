import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Send, Sparkles, Heart, Star, MessageCircle, Loader2, Moon, Sun, Linkedin } from "lucide-react";

 const apiKey = import.meta.env.VITE_GEMINI_KEY;

// const genAI = new GoogleGenerativeAI(apiKey, {
//   baseURL: "https://generativelanguage.googleapis.com/v1" 
// });

const genAI = new GoogleGenerativeAI(apiKey);



// const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

function App() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const formatResponse = (text) => {
    return text
      .replace(/\*\*\*(.*?)\*\*\*/g, '<strong class="text-pink-700 font-semibold">$1</strong>')  
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-pink-600 font-medium">$1</strong>') 
      .replace(/\*(.*?)\*/g, '<em class="text-gray-700 italic">$1</em>')  
      .replace(/\n\n/g, '</p><p class="mb-4">') 
      .replace(/\n/g, '<br/>');  
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setLoading(true);
    setResponse("");

    const skincarePrompt = `As a professional skincare AI assistant, please provide clear, well-structured advice about: ${prompt}. 
      Format your response with clear sections and avoid excessive bold formatting. Focus on actionable, gentle advice.`;

    // Helper function for automatic retries
    const fetchWithRetry = async (text, retries = 3, delay = 2000) => {
      for (let i = 0; i < retries; i++) {
        try {
          return await model.generateContent(text);
        } catch (error) {
          if (error.message.includes("503") && i < retries - 1) {
            console.log(`Traffic high. Retrying in ${delay / 1000}s...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;  
          } else {
            throw error;  
          }
        }
      }
    };

    try {
      const result = await fetchWithRetry(skincarePrompt);
      setResponse(result.response.text());
    } catch (err) {
      console.error("Gemini API error:", err);

      if (err.message.includes("503")) {
        setResponse("Our AI experts are currently helping a lot of people! 🌸 Please give it a few minutes and try asking again.");
      } else {
        setResponse("Oops, something went wrong: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-500 ${
      darkMode 
        ? 'bg-gradient-to-br from-purple-900 via-pink-900 to-rose-900' 
        : 'bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50'
    }`}>
      
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-3 rounded-2xl shadow-lg transition-all duration-300 hover:scale-105 ${
            darkMode
              ? 'bg-pink-800/80 hover:bg-pink-700/80 text-pink-200 backdrop-blur-sm border border-pink-700/50'
              : 'bg-white/80 hover:bg-white/90 text-pink-600 backdrop-blur-sm border border-pink-200/50'
          }`}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-10 w-32 h-32 rounded-full opacity-20 animate-pulse ${
          darkMode ? 'bg-pink-400' : 'bg-pink-200'
        }`}></div>
        <div className={`absolute top-40 right-20 w-24 h-24 rounded-full opacity-30 animate-bounce ${
          darkMode ? 'bg-purple-400' : 'bg-rose-200'
        }`}></div>
        <div className={`absolute bottom-20 left-1/4 w-20 h-20 rounded-full opacity-25 animate-pulse delay-1000 ${
          darkMode ? 'bg-rose-400' : 'bg-purple-200'
        }`}></div>
      </div>

      <div className="relative flex-1 flex flex-col max-w-4xl mx-auto w-full px-4">
        {/* Compact Header */}
        <div className="text-center py-6">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className={`p-2.5 rounded-full shadow-lg ${
              darkMode 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500' 
                : 'bg-gradient-to-r from-pink-400 to-rose-400'
            }`}>
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className={`text-3xl md:text-4xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
              darkMode 
                ? 'from-pink-300 via-rose-300 to-purple-300' 
                : 'from-pink-600 via-rose-500 to-purple-600'
            }`}>
              GlowAI
            </h1>
          </div>
          <p className={`text-base max-w-2xl mx-auto leading-relaxed ${
            darkMode ? 'text-pink-200' : 'text-gray-600'
          }`}>
            Your personal AI skincare consultant ✨ Get personalized routines, product recommendations, and expert advice
          </p>
          
          {/* Compact Feature badges */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {["Personalized", "Analysis", "Concerns", "Tips"].map((feature, index) => (
              <span 
                key={feature}
                className={`px-3 py-1.5 backdrop-blur-sm rounded-full text-xs font-medium shadow-sm border animate-fadeIn ${
                  darkMode
                    ? 'bg-pink-800/50 text-pink-200 border-pink-700/50'
                    : 'bg-white/80 text-pink-700 border-pink-100'
                }`}
                style={{ animationDelay: `${index * 200}ms` }}
              >
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Chat Interface - Fixed Height */}
        <div className={`flex-1 flex flex-col rounded-3xl shadow-2xl border overflow-hidden ${
          darkMode
            ? 'bg-gray-900/95 backdrop-blur-xl border-pink-800/30'
            : 'bg-white/95 backdrop-blur-xl border-white/20'
        }`}>
          {/* Premium glass effect overlay */}
          <div className={`absolute inset-0 pointer-events-none ${
            darkMode
              ? 'bg-gradient-to-br from-pink-900/10 via-transparent to-purple-900/10'
              : 'bg-gradient-to-br from-white/10 via-transparent to-pink-100/10'
          }`}></div>
          
          {/* Chat Header */}
          <div className={`relative p-4 ${
            darkMode
              ? 'bg-gradient-to-r from-pink-600 via-rose-600 to-pink-700'
              : 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600'
          }`}>
            <div className="absolute inset-0 bg-black/5"></div>
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 backdrop-blur-sm rounded-2xl flex items-center justify-center border ${
                  darkMode
                    ? 'bg-pink-800/30 border-pink-700/30'
                    : 'bg-white/20 border-white/30'
                }`}>
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg tracking-tight">Your Skincare Expert</h2>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <p className={`text-sm font-medium ${
                      darkMode ? 'text-pink-200' : 'text-pink-100'
                    }`}>Online • Ready to help</p>
                  </div>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2">
                <div className={`px-3 py-1 backdrop-blur-sm rounded-full text-white text-xs font-medium border ${
                  darkMode
                    ? 'bg-pink-800/30 border-pink-700/30'
                    : 'bg-white/20 border-white/30'
                }`}>
                  AI Powered
                </div>
              </div>
            </div>
          </div>

          {/* Response Area - Scrollable */}
          <div className="flex-1 p-4 overflow-y-auto min-h-0">
            {!response && !loading && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                    darkMode
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500'
                      : 'bg-gradient-to-r from-pink-400 to-rose-400'
                  }`}>
                    <Heart className="w-8 h-8 text-white animate-pulse" />
                  </div>
                  <p className={`text-lg ${
                    darkMode ? 'text-pink-200' : 'text-gray-500'
                  }`}>Ask me anything about skincare!</p>
                  <div className="flex flex-wrap justify-center gap-2 max-w-md">
                    {["What's my skin type?", "Morning routine?", "Acne solutions?", "Anti-aging tips?"].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setPrompt(suggestion)}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors duration-200 ${
                          darkMode
                            ? 'bg-pink-800/50 hover:bg-pink-700/50 text-pink-200 border border-pink-700/30'
                            : 'bg-pink-50 hover:bg-pink-100 text-pink-700'
                        }`}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="relative">
                    <Loader2 className={`w-10 h-10 animate-spin mx-auto ${
                      darkMode ? 'text-pink-400' : 'text-pink-500'
                    }`} />
                    <div className={`absolute inset-0 w-10 h-10 border-2 rounded-full animate-ping mx-auto ${
                      darkMode ? 'border-pink-500' : 'border-pink-200'
                    }`}></div>
                  </div>
                  <p className={`font-medium ${
                    darkMode ? 'text-pink-300' : 'text-pink-600'
                  }`}>Analyzing your question...</p>
                  <p className={`text-sm ${
                    darkMode ? 'text-pink-400' : 'text-gray-500'
                  }`}>This might take a moment ✨</p>
                </div>
              </div>
            )}

            {response && (
              <div className="space-y-4">
                <div className={`relative rounded-3xl p-6 shadow-lg border animate-fadeIn overflow-hidden ${
                  darkMode
                    ? 'bg-gray-800/90 border-pink-800/30'
                    : 'bg-white border-pink-100'
                }`}>
                  {/* Premium background pattern */}
                  <div className={`absolute inset-0 opacity-60 ${
                    darkMode
                      ? 'bg-gradient-to-br from-pink-900/20 via-gray-800 to-purple-900/20'
                      : 'bg-gradient-to-br from-pink-25 via-white to-rose-25'
                  }`}></div>
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-16 translate-x-16 opacity-30 ${
                    darkMode
                      ? 'bg-gradient-to-br from-pink-600 to-purple-600'
                      : 'bg-gradient-to-br from-pink-100 to-rose-100'
                  }`}></div>
                  
                  <div className="relative flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                      darkMode
                        ? 'bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600'
                        : 'bg-gradient-to-br from-pink-400 via-rose-400 to-pink-500'
                    }`}>
                      <Star className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-bold text-lg ${
                          darkMode ? 'text-pink-100' : 'text-gray-800'
                        }`}>Your Personalized Skincare Advice</h3>
                        <div className={`px-2 py-1 text-xs font-medium rounded-full ${
                          darkMode
                            ? 'bg-pink-800/50 text-pink-200'
                            : 'bg-pink-100 text-pink-700'
                        }`}>AI Generated</div>
                      </div>
                      
                      <div className="prose prose-pink max-w-none">
                        <div 
                          className={`leading-relaxed space-y-3 ${
                            darkMode ? 'text-pink-100' : 'text-gray-700'
                          }`}
                          dangerouslySetInnerHTML={{ 
                            __html: `<p class="mb-4">${formatResponse(response)}</p>` 
                          }}
                        />
                      </div>
                      
                      {/* Action buttons */}
                      <div className={`flex flex-wrap gap-2 pt-4 border-t ${
                        darkMode ? 'border-pink-800/30' : 'border-pink-100'
                      }`}>
                        <button className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 ${
                          darkMode
                            ? 'bg-pink-800/50 hover:bg-pink-700/50 text-pink-200'
                            : 'bg-pink-50 hover:bg-pink-100 text-pink-700'
                        }`}>
                          <Heart className="w-3 h-3" />
                          Helpful
                        </button>
                        <button className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 ${
                          darkMode
                            ? 'bg-gray-700/50 hover:bg-gray-600/50 text-gray-300'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}>
                          Ask follow-up
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area - Fixed at bottom */}
          <div className={`border-t backdrop-blur-sm p-4 ${
            darkMode
              ? 'border-pink-800/20 bg-gradient-to-r from-gray-800/80 to-pink-900/20'
              : 'border-white/20 bg-gradient-to-r from-white/80 to-pink-50/80'
          }`}>
            <div className="relative">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder="Ask about skincare routines, product recommendations, skin concerns..."
                  className={`w-full px-6 py-4 pr-16 backdrop-blur-sm border rounded-2xl focus:outline-none focus:ring-2 focus:border-transparent placeholder-gray-400 shadow-lg transition-all duration-300 hover:shadow-xl ${
                    darkMode
                      ? 'bg-gray-800/90 border-pink-700/50 focus:ring-pink-500 text-pink-100'
                      : 'bg-white/90 border-pink-200/50 focus:ring-pink-400 text-gray-700'
                  }`}
                  disabled={loading}
                />
                <button
                  onClick={handleSubmit}
                  disabled={loading || !prompt.trim()}
                  className={`absolute right-2 p-3 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl ${
                    darkMode
                      ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:via-rose-600 hover:to-pink-700 focus:ring-pink-500'
                      : 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-600 hover:via-rose-600 hover:to-pink-700 focus:ring-pink-400'
                  }`}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
              
              {/* Premium input enhancement */}
              <div className={`absolute inset-0 rounded-2xl pointer-events-none ${
                darkMode
                  ? 'bg-gradient-to-r from-pink-600/5 to-purple-600/5'
                  : 'bg-gradient-to-r from-pink-400/5 to-rose-400/5'
              }`}></div>
            </div>
            
            <div className="flex items-center justify-between mt-3">
              <div className={`flex items-center gap-2 text-xs ${
                darkMode ? 'text-pink-300' : 'text-gray-500'
              }`}>
                <Sparkles className={`w-3 h-3 ${
                  darkMode ? 'text-pink-400' : 'text-pink-400'
                }`} />
                <span>Powered by advanced AI technology</span>
              </div>
              <div className={`text-xs ${
                darkMode ? 'text-pink-400' : 'text-gray-400'
              }`}>
                💕 Made with love for beautiful skin
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-4 space-y-2">
          <p className={`text-sm ${
            darkMode ? 'text-pink-300' : 'text-gray-400'
          }`}>
            Remember: Always patch test new products and consult a dermatologist for serious concerns 🌸
          </p>
          <div className={`text-xs flex justify-center items-center gap-2 ${
            darkMode ? 'text-pink-400/80' : 'text-gray-400/80'
          }`}>
<span>Designed & Built by</span>
            <a 
              href="https://www.linkedin.com/in/ujjval-dubey" 
              target="_blank" 
              rel="noopener noreferrer"
              className={`flex items-center gap-1.5 transition-all duration-300 border-b border-transparent pb-0.5 ${
                darkMode ? 'hover:text-pink-400 hover:border-pink-400' : 'hover:text-pink-600 hover:border-pink-600'
              }`}
            >
              <Linkedin className="w-4 h-4" />
              <span>Ujjval Dubey</span>
            </a>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

export default App;