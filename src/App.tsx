/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Routes, 
  Route, 
  useNavigate, 
  useLocation
} from 'react-router-dom';
import { 
  Newspaper, 
  PlusCircle, 
  Trash2, 
  LogOut, 
  LogIn, 
  Clock, 
  ChevronRight,
  AlertCircle,
  Menu,
  X,
  Image as ImageIcon,
  ChevronLeft,
  TrendingUp,
  Globe,
  ShieldAlert,
  Flame,
  Search,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

// Types
interface NewsPost {
  id: number;
  title: string;
  content: string;
  category: string;
  images?: string[];
  createdAt: string;
}

const CATEGORIES = ["General", "Political", "Sports", "Gossips", "World"];

export default function App() {
  const [news, setNews] = useState<NewsPost[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();
  const showAdmin = location.pathname === '/admin';

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Auth State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('lankabuzz_token');
    if (token) {
      setIsAdmin(true);
    }
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      setNews(data);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  // Auto-slide for carousel
  useEffect(() => {
    if (news.length > 0 && !showAdmin) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % Math.min(news.length, 5));
      }, 6000);
      return () => clearInterval(timer);
    }
  }, [news.length, showAdmin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('lankabuzz_token', data.token);
        setIsAdmin(true);
        setUsername('');
        setPassword('');
      } else {
        setAuthError(data.error || 'Login failed');
      }
    } catch (error) {
      setAuthError('Server error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('lankabuzz_token');
    setIsAdmin(false);
    navigate('/');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setSelectedFiles(Array.from(files).slice(0, 2));
    }
  };

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setIsUploading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('category', category);
    selectedFiles.forEach(file => {
      formData.append('images', file);
    });

    try {
      const token = localStorage.getItem('lankabuzz_token');
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        setTitle('');
        setContent('');
        setCategory('General');
        setSelectedFiles([]);
        fetchNews();
        navigate('/');
      }
    } catch (error) {
      console.error('Error adding news:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteNews = async (id: number) => {
    if (!isAdmin) return;
    if (!window.confirm('Are you sure you want to delete this news post?')) return;

    try {
      const token = localStorage.getItem('lankabuzz_token');
      const res = await fetch(`/api/news/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchNews();
      }
    } catch (error) {
      console.error('Error deleting news:', error);
    }
  };

  const filteredNews = activeCategory === "All" 
    ? news 
    : news.filter(p => p.category === activeCategory);

  const sliderNews = news.slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Top Bar & Breaking News Ticker */}
      <div className="bg-slate-900 text-white py-2 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
          <div className="flex items-center gap-4 overflow-hidden flex-1">
            <span className="flex items-center gap-1 bg-primary px-2 py-0.5 rounded text-white whitespace-nowrap">
              <Flame className="w-3 h-3 text-accent animate-pulse" /> Breaking
            </span>
            <div className="flex-1 overflow-hidden relative h-4">
              <motion.div 
                animate={{ x: [1000, -2000] }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="whitespace-nowrap absolute flex gap-8"
              >
                {news.length > 0 ? news.map(n => (
                  <span key={n.id} className="hover:text-primary cursor-pointer transition-colors">• {n.title}</span>
                )) : (
                  <span>• Welcome to LankaBuzz News - Your trusted source for breaking updates and gossip • Stay tuned for the latest headlines from around the island •</span>
                )}
              </motion.div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 ml-8">
            <span className="flex items-center gap-1 text-slate-400"><Clock className="w-3 h-3" /> {new Date().toDateString()}</span>
            <div className="flex gap-2">
              <div className="w-5 h-5 bg-white/5 rounded flex items-center justify-center hover:bg-primary transition-all cursor-pointer"><Share2 className="w-3 h-3" /></div>
              <div className="w-5 h-5 bg-white/5 rounded flex items-center justify-center hover:bg-primary transition-all cursor-pointer"><Globe className="w-3 h-3" /></div>
            </div>
          </div>
        </div>
      </div>

      {/* Header & Logo */}
      <header className="bg-white border-b-4 border-primary">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div 
            className="cursor-pointer" 
            onClick={() => { navigate('/'); setActiveCategory("All"); }}
          >
            <div className="flex items-center gap-1">
              <div className="bg-primary px-4 py-3 rounded-l-sm">
                <h1 className="text-5xl font-black tracking-tighter leading-none text-white italic">LANKA</h1>
              </div>
              <div className="bg-slate-900 px-4 py-3 rounded-r-sm border-l-2 border-accent">
                <h1 className="text-5xl font-black tracking-tighter leading-none text-accent italic">BUZZ</h1>
              </div>
            </div>
            <div className="flex items-center justify-between mt-1 px-1">
              <p className="text-[9px] font-black text-slate-900 uppercase tracking-[0.4em]">News & Gossip Portal</p>
              <div className="h-0.5 flex-1 bg-slate-200 ml-4"></div>
            </div>
          </div>

          {/* Banner Ad Placeholder */}
          <div className="hidden lg:flex w-[728px] h-24 bg-slate-50 rounded border border-slate-200 items-center justify-center text-slate-300 font-bold text-[10px] uppercase tracking-[0.3em] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="flex flex-col items-center">
              <ImageIcon className="w-6 h-6 mb-1 opacity-20" />
              <span>Leaderboard Advertisement (728x90)</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navbar */}
      <nav className="bg-slate-900 text-white sticky top-0 z-50 shadow-xl border-b border-primary/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-12 items-center">
            <div className="flex items-center h-full">
              <button 
                onClick={() => setActiveCategory("All")}
                className={`px-5 h-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === "All" ? 'bg-primary text-white' : 'hover:bg-white/5'}`}
              >
                Home
              </button>
              <div className="hidden lg:flex h-full">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 h-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-primary text-white' : 'hover:bg-white/5'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded px-3 py-1">
                <Search className="w-3 h-3 text-slate-400 mr-2" />
                <input type="text" placeholder="Search news..." className="bg-transparent border-none outline-none text-[10px] font-bold w-32 focus:w-48 transition-all text-white placeholder:text-slate-600" />
              </div>
              
              {isAdmin && (
                <button 
                  onClick={() => navigate('/admin')}
                  className="flex items-center gap-2 px-4 py-1.5 bg-primary text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-all"
                >
                  {showAdmin ? <ChevronLeft className="w-3 h-3" /> : <PlusCircle className="w-3 h-3" />}
                  {showAdmin ? 'Back' : 'Admin'}
                </button>
              )}
              
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-slate-800 text-white overflow-hidden border-t border-white/5"
          >
            <div className="px-4 py-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => { setActiveCategory("All"); setIsMenuOpen(false); }} className="p-3 text-[10px] font-black uppercase tracking-widest bg-white/5 rounded-lg text-left">Home</button>
                {CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => { setActiveCategory(cat); setIsMenuOpen(false); }} className="p-3 text-[10px] font-black uppercase tracking-widest bg-white/5 rounded-lg text-left">{cat}</button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/admin" element={
            isAdmin ? (
              <motion.div 
                key="admin"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-3xl mx-auto"
              >
                <div className="bg-white p-8 rounded-2xl shadow-2xl border border-slate-200">
                  <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <PlusCircle className="text-primary w-8 h-8" />
                    Post New Update
                  </h2>
                  <form onSubmit={handleAddNews} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Headline</label>
                        <input 
                          type="text" 
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-primary outline-none transition-all font-bold"
                          placeholder="News Title"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Category</label>
                        <select 
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-primary outline-none transition-all font-bold"
                        >
                          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500">Content</label>
                      <textarea 
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={8}
                        className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-primary outline-none transition-all font-medium resize-none"
                        placeholder="Write news content..."
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500">Images (Max 2)</label>
                      <div className="flex items-center gap-4">
                        <label className="flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                          <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Upload Images</span>
                          <input type="file" multiple accept="image/*" onChange={handleImageChange} className="hidden" />
                        </label>
                        {selectedFiles.map((file, i) => (
                          <div key={i} className="w-24 h-24 rounded-xl overflow-hidden shadow-md relative">
                            <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-primary text-white p-1 rounded-full"><X className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button 
                        disabled={isUploading}
                        type="submit"
                        className="flex-1 bg-primary text-white py-4 rounded-xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 transition-all"
                      >
                        {isUploading ? 'Publishing...' : 'Publish Now'}
                      </button>
                      <button 
                        type="button"
                        onClick={() => navigate('/')}
                        className="px-8 py-4 bg-slate-100 text-slate-600 rounded-xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-xl border border-slate-200">
                <ShieldAlert className="w-16 h-16 text-primary mb-4" />
                <h2 className="text-2xl font-black text-slate-900 mb-2">Staff Access Only</h2>
                <p className="text-slate-500 mb-8 font-medium">Please sign in with your credentials to continue.</p>
                
                <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Username</label>
                    <input 
                      type="text" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-primary outline-none font-bold"
                      placeholder="Enter username"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Password</label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-primary outline-none font-bold"
                      placeholder="Enter password"
                      required
                    />
                  </div>
                  {authError && <p className="text-red-500 text-[10px] font-bold">{authError}</p>}
                  <button 
                    type="submit"
                    className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-primary text-white rounded-xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all"
                  >
                    <LogIn className="w-5 h-5" />
                    Login to Admin
                  </button>
                </form>
              </div>
            )
          } />
          <Route path="/" element={
            <motion.div key="news" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
              
              {/* News Slider */}
              {sliderNews.length > 0 && activeCategory === "All" && (
                <div className="relative h-[400px] md:h-[500px] rounded-sm overflow-hidden shadow-2xl group border-b-4 border-primary">
                  <AnimatePresence mode="wait">
                    <motion.div 
                      key={currentSlide}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8 }}
                      className="absolute inset-0"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent z-10" />
                      {sliderNews[currentSlide].images?.[0] ? (
                        <img src={sliderNews[currentSlide].images[0]} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Newspaper className="w-20 h-20 text-slate-700" />
                        </div>
                      )}
                      
                      <div className="absolute bottom-0 left-0 p-6 md:p-12 z-20 max-w-4xl">
                        <motion.div 
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          className="flex items-center gap-3 mb-4"
                        >
                          <span className="px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-sm">
                            {sliderNews[currentSlide].category}
                          </span>
                          <span className="text-white/60 text-[10px] font-bold flex items-center gap-1 bg-black/40 px-2 py-1 rounded-sm backdrop-blur-sm">
                            <Clock className="w-3 h-3" /> {new Date(sliderNews[currentSlide].createdAt).toLocaleDateString()}
                          </span>
                        </motion.div>
                        <motion.h2 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="text-3xl md:text-5xl font-black text-white leading-[1.1] mb-6 italic drop-shadow-lg"
                        >
                          {sliderNews[currentSlide].title}
                        </motion.h2>
                        <motion.div 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.4 }}
                          className="flex items-center gap-4"
                        >
                          <button className="px-8 py-3 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-sm hover:bg-accent hover:text-slate-900 transition-all shadow-lg shadow-primary/20">Read Full Story</button>
                        </motion.div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  
                  {/* Slider Controls */}
                  <div className="absolute bottom-8 right-8 z-30 flex flex-col gap-3">
                    {sliderNews.map((_, i) => (
                      <button 
                        key={i} 
                        onClick={() => setCurrentSlide(i)}
                        className={`w-1 transition-all rounded-full ${currentSlide === i ? 'h-10 bg-primary' : 'h-4 bg-white/30 hover:bg-white/50'}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Main Content Area */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* News Feed */}
                <div className="lg:col-span-8 space-y-8">
                  <div className="flex items-center justify-between border-b-2 border-primary pb-2">
                    <h2 className="text-lg font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      {activeCategory === "All" ? "Latest Headlines" : `${activeCategory} News`}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredNews.map((post, i) => (
                      <motion.article 
                        key={post.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-white rounded-sm overflow-hidden news-card-shadow group border border-slate-200 flex flex-col hover:border-primary/50 transition-all"
                      >
                        <div className="aspect-video relative overflow-hidden">
                          {post.images?.[0] ? (
                            <img src={post.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                          ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center"><Newspaper className="w-10 h-10 text-slate-300" /></div>
                          )}
                          <div className="absolute top-0 left-0 px-3 py-1 bg-primary text-white text-[9px] font-black uppercase tracking-widest rounded-br-sm shadow-lg">
                            {post.category}
                          </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                            <Clock className="w-3 h-3 text-primary" />
                            {new Date(post.createdAt).toLocaleDateString()}
                          </div>
                          <h3 className="text-xl font-black leading-[1.2] mb-4 group-hover:text-primary transition-colors italic">
                            {post.title}
                          </h3>
                          <div className="text-slate-600 text-sm line-clamp-3 prose prose-sm mb-6 leading-relaxed">
                            <ReactMarkdown>{post.content}</ReactMarkdown>
                          </div>
                          <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-1 hover:gap-3 transition-all group-hover:text-slate-900">
                              Read More <ChevronRight className="w-3 h-3" />
                            </button>
                            {isAdmin && (
                              <button 
                                onClick={() => handleDeleteNews(post.id)}
                                className="p-2 text-slate-300 hover:text-primary hover:bg-primary/5 rounded-full transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 space-y-8">
                  {/* Categories Widget */}
                  <div className="bg-white rounded-sm shadow-sm p-6 border-t-4 border-primary">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6 flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-primary" />
                      Categories
                    </h3>
                    <div className="grid grid-cols-1 gap-1">
                      {CATEGORIES.map(cat => (
                        <button 
                          key={cat}
                          onClick={() => setActiveCategory(cat)}
                          className={`flex items-center justify-between p-3 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-primary text-white shadow-lg' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-l-2 border-transparent hover:border-primary'}`}
                        >
                          <span>{cat}</span>
                          <ChevronRight className="w-3 h-3 opacity-50" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Trending Widget */}
                  <div className="bg-slate-900 text-white rounded-sm p-6 shadow-xl border-t-4 border-accent">
                    <h3 className="text-sm font-black uppercase tracking-widest mb-8 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-accent" />
                      Trending Buzz
                    </h3>
                    <div className="space-y-8">
                      {news.slice(0, 5).map((n, i) => (
                        <div key={n.id} className="flex gap-4 group cursor-pointer relative">
                          <span className="text-4xl font-black text-white/10 italic absolute -left-2 -top-4 group-hover:text-primary/20 transition-colors">0{i+1}</span>
                          <div className="relative z-10 pl-6">
                            <p className="text-[11px] font-black leading-tight group-hover:text-accent transition-colors line-clamp-2 uppercase tracking-tight italic">{n.title}</p>
                            <span className="text-[8px] text-slate-500 font-bold mt-1 block">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sidebar Ad */}
                  <div className="w-full aspect-square bg-slate-50 rounded-sm border border-slate-200 flex flex-col items-center justify-center text-slate-300 p-6 text-center relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    <ImageIcon className="w-8 h-8 mb-2 opacity-10" />
                    <span className="text-[9px] font-black uppercase tracking-[0.3em]">Square Advertisement<br/>(300x250)</span>
                  </div>
                </aside>
              </div>
            </motion.div>
          } />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white pt-20 pb-10 mt-20 border-t-8 border-primary">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-1 mb-8">
                <div className="bg-primary px-3 py-2 rounded-sm">
                  <span className="text-2xl font-black tracking-tighter italic text-white">LANKA</span>
                </div>
                <div className="bg-white/10 px-3 py-2 rounded-sm">
                  <span className="text-2xl font-black tracking-tighter italic text-accent">BUZZ</span>
                </div>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-md italic font-medium">
                "Sri Lanka's premier destination for the latest news, viral gossip, and trending island updates. We bring you the buzz as it happens, with integrity and speed."
              </p>
            </div>
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-8 border-b border-white/5 pb-2">Navigation</h4>
              <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                <li className="hover:text-accent cursor-pointer transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-primary" /> About LankaBuzz</li>
                <li className="hover:text-accent cursor-pointer transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-primary" /> Editorial Policy</li>
                <li className="hover:text-accent cursor-pointer transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-primary" /> Contact Support</li>
                <li className="hover:text-accent cursor-pointer transition-colors flex items-center gap-2"><ChevronRight className="w-3 h-3 text-primary" /> Privacy & Terms</li>
              </ul>
            </div>
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-8 border-b border-white/5 pb-2">Social Hub</h4>
              <div className="flex gap-3 mb-8">
                <div className="w-10 h-10 bg-white/5 rounded-sm flex items-center justify-center hover:bg-primary transition-all cursor-pointer border border-white/10"><Share2 className="w-4 h-4" /></div>
                <div className="w-10 h-10 bg-white/5 rounded-sm flex items-center justify-center hover:bg-primary transition-all cursor-pointer border border-white/10"><Globe className="w-4 h-4" /></div>
                <div className="w-10 h-10 bg-white/5 rounded-sm flex items-center justify-center hover:bg-primary transition-all cursor-pointer border border-white/10"><TrendingUp className="w-4 h-4" /></div>
              </div>
              {isAdmin && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-400">Logged in as Admin</span>
                  <button onClick={handleLogout} className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-white transition-colors text-left">Sign Out</button>
                </div>
              )}
            </div>
          </div>
          <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">
              &copy; 2026 LankaBuzz Media Network. All rights reserved.
            </p>
            <div className="flex gap-6 text-[9px] font-black text-slate-600 uppercase tracking-widest">
              <span className="hover:text-slate-400 cursor-pointer">Sitemap</span>
              <span className="hover:text-slate-400 cursor-pointer">RSS Feed</span>
              <span className="hover:text-slate-400 cursor-pointer">Archive</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
