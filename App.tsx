
import React, { useState, useCallback } from 'react';
import { DesignStyle, ChatMessage } from './types';
// Fix: Corrected the casing of reimagineSpace import
import { reimagineSpace, editSpace, chatWithAI } from './services/geminiService';
import ComparisonSlider from './components/ComparisonSlider';
import StyleCarousel from './components/StyleCarousel';
import ChatPanel from './components/ChatPanel';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentStyle, setCurrentStyle] = useState<DesignStyle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setOriginalImage(base64);
        setCurrentImage(null);
        setCurrentStyle(null);
        setMessages([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStyleSelect = async (style: DesignStyle) => {
    if (!originalImage) return;
    setIsLoading(true);
    setCurrentStyle(style);
    try {
      const reimagined = await reimagineSpace(originalImage, style);
      setCurrentImage(reimagined);
      
      const welcomeMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        text: `I've reimagined your space in a beautiful ${style} style! How do you like the layout? You can ask me to change specific items or find furniture from this look.`
      };
      setMessages([welcomeMsg]);
    } catch (err) {
      console.error(err);
      alert("Something went wrong while reimagining your space.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Logic: If it sounds like an image edit request, trigger Gemini 2.5 Flash Image
      const editKeywords = ['change', 'add', 'remove', 'replace', 'make', 'put', 'filter', 'rug', 'wall', 'paint'];
      const isEditRequest = editKeywords.some(keyword => text.toLowerCase().includes(keyword));

      if (isEditRequest && (currentImage || originalImage)) {
        const baseImg = currentImage || originalImage!;
        const updatedImage = await editSpace(baseImg, text);
        setCurrentImage(updatedImage);
        
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: "I've updated the design according to your request. What do you think?"
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        // General chat/search request
        const response = await chatWithAI(text, messages, currentImage);
        
        const groundingLinks = response.candidates?.[0]?.groundingMetadata?.groundingChunks
          ?.map((chunk: any) => ({
            title: chunk.web?.title || chunk.maps?.title || 'Link',
            uri: chunk.web?.uri || chunk.maps?.uri || '#'
          })).filter((link: any) => link.uri !== '#') || [];

        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: response.text || "I'm here to help with your design needs!",
          groundingLinks
        };
        setMessages(prev => [...prev, botMsg]);
      }
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I encountered an error while processing that. Could you try again?"
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">W</span>
          </div>
          <span className="font-serif italic text-xl font-bold text-neutral-900 tracking-tight">Wan Interiors</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium text-neutral-500">
          <a href="#" className="text-neutral-900">Room Studio</a>
          <a href="#" className="hover:text-neutral-900">Design Gallery</a>
          <a href="#" className="hover:text-neutral-900">Furniture</a>
        </div>
        <button className="bg-neutral-900 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors">
          Get Started
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-12">
        {/* Header Hero */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-5xl font-serif text-neutral-900 mb-6 leading-tight">
            Reimagine your space with <span className="italic">AI Precision.</span>
          </h1>
          <p className="text-neutral-500 leading-relaxed text-lg">
            Upload a photo and let Wan's generative intelligence transform your room into a designer's masterpiece.
          </p>
        </div>

        {!originalImage ? (
          /* Upload Section */
          <div className="max-w-3xl mx-auto bg-white border-2 border-dashed border-neutral-200 rounded-3xl p-12 text-center transition-all hover:border-neutral-400 group">
            <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-10 h-10 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Upload your room photo</h2>
            <p className="text-neutral-400 mb-8">JPEG, PNG or HEIC. For best results, use a well-lit wide angle shot.</p>
            <label className="bg-neutral-900 text-white px-8 py-3 rounded-full cursor-pointer hover:bg-neutral-800 transition-colors inline-block font-medium">
              Choose File
              <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </label>
          </div>
        ) : (
          /* Editor Section */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Visualizer Column */}
            <div className="lg:col-span-8 space-y-8">
              <div className="relative group">
                {currentImage ? (
                  <ComparisonSlider original={originalImage} generated={currentImage} />
                ) : (
                  <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-xl">
                    <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                    {isLoading && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white p-8">
                        <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
                        <p className="text-xl font-medium">Curating your space...</p>
                        <p className="text-sm text-white/60 mt-2">Gemini is rendering high-fidelity architectural details.</p>
                      </div>
                    )}
                  </div>
                )}
                <button 
                  onClick={() => {
                    setOriginalImage(null);
                    setCurrentImage(null);
                    setMessages([]);
                  }}
                  className="absolute top-4 left-4 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-2 rounded-full transition-colors"
                  title="Remove Image"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <StyleCarousel 
                onStyleSelect={handleStyleSelect} 
                currentStyle={currentStyle} 
                disabled={isLoading}
              />
            </div>

            {/* Chat/Controls Column */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-neutral-900 text-white rounded-3xl p-8 shadow-xl">
                <h3 className="text-2xl font-serif mb-4 italic">Design Brief</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
                    <span className="text-white/50">Base Style</span>
                    <span className="font-medium">{currentStyle || 'Awaiting Selection'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-white/10 pb-3">
                    <span className="text-white/50">Render Engine</span>
                    <span className="font-medium">Gemini 2.5 Flash Image</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/50">Assistant</span>
                    <span className="font-medium">Pro-3 Reasoning</span>
                  </div>
                </div>
              </div>

              <ChatPanel 
                messages={messages} 
                onSendMessage={handleSendMessage} 
                isLoading={isLoading} 
              />
            </div>
          </div>
        )}

        {/* Features / Footer */}
        <section className="mt-32 pt-20 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="w-12 h-12 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-neutral-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h4 className="font-semibold mb-2">Infinite Inspiration</h4>
            <p className="text-sm text-neutral-500 leading-relaxed">Switch between dozen of architectural styles instantly with our specialized prompts.</p>
          </div>
          <div>
            <div className="w-12 h-12 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-neutral-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h4 className="font-semibold mb-2">Shoppable Grounding</h4>
            <p className="text-sm text-neutral-500 leading-relaxed">Get direct links to furniture and decor pieces that match your AI-generated design.</p>
          </div>
          <div>
            <div className="w-12 h-12 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-neutral-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h4 className="font-semibold mb-2">Interactive Editing</h4>
            <p className="text-sm text-neutral-500 leading-relaxed">Don't like the rug? Ask the assistant to swap it. It's like having a real designer on call.</p>
          </div>
        </section>
      </main>

      <footer className="mt-32 py-12 border-t border-neutral-100 text-center">
        <p className="text-neutral-400 text-sm">© 2024 Wan Interiors AI. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;
