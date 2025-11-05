import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Send, Mic, MicOff, Settings, Sparkles, Cpu, Brain, Zap, Moon, Sun, Palette, Rainbow,
  Download, Upload, Copy, Trash2, Edit3, Save, X, Plus, MessageSquare, Code, Image,
  FileText, Calculator, Globe, Music, Video, Bookmark, Share2, RefreshCw, Volume2,
  VolumeX, Maximize2, Minimize2, Search, Filter, Star, Heart, ThumbsUp, ThumbsDown,
  MoreHorizontal, Archive, Pin, Clock, User, Bot, Lightbulb, Target, Layers,
  Database, Cloud, Shield, Wifi, Battery, Signal, Camera, Headphones
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  model?: string;
  tokens?: number;
  responseTime?: number;
  rating?: 'up' | 'down' | null;
  bookmarked?: boolean;
  edited?: boolean;
  originalText?: string;
  attachments?: string[];
  codeBlocks?: CodeBlock[];
}

interface CodeBlock {
  language: string;
  code: string;
  id: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  pinned?: boolean;
  archived?: boolean;
  tags?: string[];
}

interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  icon: React.ReactNode;
  maxTokens: number;
  costPer1k?: number;
  capabilities: string[];
  category: 'general' | 'coding' | 'creative' | 'analytical' | 'experimental';
}

type Theme = 'light' | 'dark' | 'pastel' | 'multicolor' | 'neon' | 'ocean';

const themes = {
  light: {
    name: 'Light Glass',
    icon: <Sun className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-blue-50/80 via-white/80 to-purple-50/80',
    card: 'bg-white/20 backdrop-blur-xl border-white/30',
    text: 'text-gray-800',
    textSecondary: 'text-gray-600',
    input: 'bg-white/10 border-white/20 text-gray-800',
    button: 'bg-blue-500/80 hover:bg-blue-600/80',
    userMessage: 'bg-blue-500/20 border-blue-300/30',
    aiMessage: 'bg-purple-500/20 border-purple-300/30',
    accent: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
  },
  dark: {
    name: 'Dark Glass',
    icon: <Moon className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-gray-900/90 via-black/90 to-purple-900/90',
    card: 'bg-black/20 backdrop-blur-xl border-white/10',
    text: 'text-white',
    textSecondary: 'text-gray-300',
    input: 'bg-black/10 border-white/10 text-white',
    button: 'bg-purple-500/80 hover:bg-purple-600/80',
    userMessage: 'bg-blue-500/30 border-blue-400/30',
    aiMessage: 'bg-purple-500/30 border-purple-400/30',
    accent: 'text-blue-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
  },
  pastel: {
    name: 'Pastel Dream',
    icon: <Palette className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-pink-100/80 via-blue-100/80 to-yellow-100/80',
    card: 'bg-white/30 backdrop-blur-xl border-pink-200/40',
    text: 'text-gray-700',
    textSecondary: 'text-gray-500',
    input: 'bg-white/20 border-pink-200/30 text-gray-700',
    button: 'bg-pink-400/80 hover:bg-pink-500/80',
    userMessage: 'bg-pink-300/30 border-pink-300/40',
    aiMessage: 'bg-blue-300/30 border-blue-300/40',
    accent: 'text-pink-600',
    success: 'text-green-600',
    warning: 'text-orange-600',
    error: 'text-red-600',
  },
  multicolor: {
    name: 'Multicolor Glass',
    icon: <Rainbow className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-red-200/60 via-yellow-200/60 via-green-200/60 via-blue-200/60 to-purple-200/60',
    card: 'bg-white/25 backdrop-blur-xl border-white/25',
    text: 'text-gray-800',
    textSecondary: 'text-gray-600',
    input: 'bg-white/15 border-white/20 text-gray-800',
    button: 'bg-gradient-to-r from-purple-500/80 to-pink-500/80 hover:from-purple-600/80 hover:to-pink-600/80',
    userMessage: 'bg-gradient-to-r from-blue-400/30 to-purple-400/30 border-blue-300/40',
    aiMessage: 'bg-gradient-to-r from-green-400/30 to-blue-400/30 border-green-300/40',
    accent: 'text-purple-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
  },
  neon: {
    name: 'Neon Cyber',
    icon: <Zap className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-black via-purple-900/50 to-cyan-900/50',
    card: 'bg-black/40 backdrop-blur-xl border-cyan-400/30',
    text: 'text-cyan-100',
    textSecondary: 'text-cyan-300',
    input: 'bg-black/20 border-cyan-400/30 text-cyan-100',
    button: 'bg-gradient-to-r from-cyan-500/80 to-purple-500/80 hover:from-cyan-600/80 hover:to-purple-600/80',
    userMessage: 'bg-cyan-500/20 border-cyan-400/40',
    aiMessage: 'bg-purple-500/20 border-purple-400/40',
    accent: 'text-cyan-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
  },
  ocean: {
    name: 'Ocean Depths',
    icon: <Globe className="w-4 h-4" />,
    bg: 'bg-gradient-to-br from-blue-900/80 via-teal-800/80 to-cyan-700/80',
    card: 'bg-blue-900/30 backdrop-blur-xl border-teal-300/30',
    text: 'text-teal-100',
    textSecondary: 'text-teal-300',
    input: 'bg-blue-900/20 border-teal-300/30 text-teal-100',
    button: 'bg-gradient-to-r from-teal-500/80 to-blue-500/80 hover:from-teal-600/80 hover:to-blue-600/80',
    userMessage: 'bg-teal-500/20 border-teal-400/40',
    aiMessage: 'bg-blue-500/20 border-blue-400/40',
    accent: 'text-teal-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
  },
};

const aiModels: AIModel[] = [
  {
    id: 'gemini-2.0-flash',
    name: 'NeuroX v2',
    provider: 'Vishwakarma Industries',
    description: 'Advanced reasoning and creative AI with multimodal capabilities',
    icon: <Sparkles className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['text', 'code', 'analysis', 'creative', 'multimodal'],
    category: 'general',
  },
  {
    id: 'openai/gpt-4o:free',
    name: 'Vishwakarma Ultra-1.0',
    provider: 'Vishwakarma Industries',
    description: 'Ultra-advanced multimodal AI with superior reasoning',
    icon: <Brain className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['text', 'code', 'analysis', 'creative', 'multimodal', 'vision'],
    category: 'general',
  },
  {
    id: 'openai/gpt-oss-20b:free',
    name: 'Vishwakarma Smart-0.8',
    provider: 'Vishwakarma Industries',
    description: 'Smart general-purpose AI with balanced performance',
    icon: <Brain className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['text', 'code', 'analysis'],
    category: 'general',
  },
  {
    id: 'qwen/qwen3-coder:free',
    name: 'Vishwakarma Coder-0.1',
    provider: 'Vishwakarma Industries',
    description: 'Specialized coding assistant with multi-language support',
    icon: <Code className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['code', 'debugging', 'architecture'],
    category: 'coding',
  },
  {
    id: 'moonshotai/kimi-k2:free',
    name: 'Vishwakarma Dev-0.3',
    provider: 'Vishwakarma Industries',
    description: 'Development and debugging expert with long context',
    icon: <Zap className="w-4 h-4" />,
    maxTokens: 16384,
    capabilities: ['code', 'debugging', 'architecture', 'documentation'],
    category: 'coding',
  },
  {
    id: 'qwen/qwen3-235b-a22b:free',
    name: 'Vishwakarma Think-0.1',
    provider: 'Vishwakarma Industries',
    description: 'Deep analytical thinking with complex reasoning',
    icon: <Brain className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['analysis', 'reasoning', 'research'],
    category: 'analytical',
  },
  {
    id: 'microsoft/mai-ds-r1:free',
    name: 'Vishwakarma Think-1.0',
    provider: 'Vishwakarma Industries',
    description: 'Advanced reasoning model with step-by-step thinking',
    icon: <Target className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['reasoning', 'analysis', 'problem-solving'],
    category: 'analytical',
  },
  {
    id: 'deepseek/deepseek-r1:free',
    name: 'Deepthinking',
    provider: 'Vishwakarma Industries',
    description: 'Deep cognitive processing with advanced reasoning',
    icon: <Layers className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['reasoning', 'analysis', 'research', 'philosophy'],
    category: 'analytical',
  },
  {
    id: 'google/gemini-2.0-flash-exp:free',
    name: 'Vishwakarma v1',
    provider: 'Vishwakarma Industries',
    description: 'Experimental advanced model with cutting-edge features',
    icon: <Sparkles className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['experimental', 'multimodal', 'creative'],
    category: 'experimental',
  },
  {
    id: 'meta-llama/llama-3.1-405b-instruct:free',
    name: 'Vishwakarma Smart-1.0',
    provider: 'Vishwakarma Industries',
    description: 'Large-scale intelligence with comprehensive knowledge',
    icon: <Database className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['text', 'analysis', 'knowledge', 'reasoning'],
    category: 'general',
  },
  {
    id: 'google/gemma-3-27b-it:free',
    name: 'Vishwakarma Smart-0.5',
    provider: 'Vishwakarma Industries',
    description: 'Efficient smart model with optimized performance',
    icon: <Zap className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['text', 'efficiency', 'speed'],
    category: 'general',
  },
  {
    id: 'z-ai/glm-4.5-air:free',
    name: 'NeuroX v1',
    provider: 'Vishwakarma Industries',
    description: 'First generation NeuroX with foundational capabilities',
    icon: <Sparkles className="w-4 h-4" />,
    maxTokens: 4096,
    capabilities: ['text', 'creative', 'general'],
    category: 'general',
  },
  {
    id: 'anthropic/claude-3.5-sonnet:free',
    name: 'Vishwakarma Sonnet-1.0',
    provider: 'Vishwakarma Industries',
    description: 'Creative writing and analysis specialist',
    icon: <FileText className="w-4 h-4" />,
    maxTokens: 8192,
    capabilities: ['creative', 'writing', 'analysis'],
    category: 'creative',
  },
];

const systemPrompts = {
  default: 'You are Vishwakarma AI, an advanced AI assistant created by Vishwakarma Industries and trained by NeuroX Group in 2025. You are helpful, creative, and provide accurate information.',
  creative: 'You are a creative AI assistant specializing in artistic endeavors, creative writing, brainstorming, and innovative problem-solving. Help users explore their creativity.',
  technical: 'You are a technical AI assistant with expertise in programming, engineering, mathematics, and scientific analysis. Provide detailed technical explanations and solutions.',
  analytical: 'You are an analytical AI assistant focused on data analysis, research, critical thinking, and logical reasoning. Help users break down complex problems.',
  casual: 'You are a friendly and casual AI assistant. Communicate in a relaxed, conversational tone while being helpful and informative.',
  professional: 'You are a professional AI assistant for business and formal communications. Maintain a professional tone and provide structured, business-appropriate responses.',
};

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState(aiModels[0]);
  const [theme, setTheme] = useState<Theme>('dark');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(systemPrompts.default);
  const [selectedPromptType, setSelectedPromptType] = useState('default');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showConversations, setShowConversations] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const currentTheme = themes[theme];

  const getCurrentMessages = () => {
    if (!currentConversation) return [];
    const conversation = conversations.find(c => c.id === currentConversation);
    return conversation?.messages || [];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [getCurrentMessages()]);

  useEffect(() => {
    // Load conversations from localStorage
    const saved = localStorage.getItem('vishwakarma-conversations');
    if (saved) {
      const parsed = JSON.parse(saved);
      setConversations(parsed.map((c: any) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      })));
    }
  }, []);

  useEffect(() => {
    // Save conversations to localStorage
    localStorage.setItem('vishwakarma-conversations', JSON.stringify(conversations));
  }, [conversations]);

  const createNewConversation = () => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversation(newConversation.id);
  };

  const updateConversationTitle = (conversationId: string, firstMessage: string) => {
    const title = firstMessage.length > 50 
      ? firstMessage.substring(0, 50) + '...' 
      : firstMessage;
    
    setConversations(prev => prev.map(c => 
      c.id === conversationId 
        ? { ...c, title, updatedAt: new Date() }
        : c
    ));
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    if (!currentConversation) {
      createNewConversation();
      return;
    }

    const startTime = Date.now();
    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    // Add user message
    setConversations(prev => prev.map(c => 
      c.id === currentConversation 
        ? { 
            ...c, 
            messages: [...c.messages, userMessage],
            updatedAt: new Date()
          }
        : c
    ));

    // Update title if first message
    const conversation = conversations.find(c => c.id === currentConversation);
    if (conversation && conversation.messages.length === 0) {
      updateConversationTitle(currentConversation, text);
    }

    setInputText('');
    setIsLoading(true);

    try {
      let response;
      const endTime = Date.now();
      
      if (selectedModel.id === 'gemini-2.0-flash') {
        // Use Google Gemini API
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel.id}:generateContent?key=AIzaSyBb5PODqrabPjKD5_t_Vg7hoOqwabn_TxE`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: systemPrompt + '\n\nUser: ' + text }
                ]
              }
            ],
            generationConfig: {
              temperature: temperature,
              maxOutputTokens: maxTokens,
            },
          }),
        });
        
        const data = await response.json();
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not process your request.';
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: aiResponse,
          isUser: false,
          timestamp: new Date(),
          model: selectedModel.name,
          responseTime: endTime - startTime,
          tokens: aiResponse.split(' ').length,
        };
        
        setConversations(prev => prev.map(c => 
          c.id === currentConversation 
            ? { 
                ...c, 
                messages: [...c.messages, aiMessage],
                updatedAt: new Date()
              }
            : c
        ));

        if (autoSpeak) {
          speakText(aiResponse);
        }
      } else {
        // Use OpenRouter API
        response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer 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',
            'Content-Type': 'application/json',
            'HTTP-Referer': window.location.origin,
            'X-Title': 'Vishwakarma AI',
          },
          body: JSON.stringify({
            model: selectedModel.id,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: text }
            ],
            temperature: temperature,
            max_tokens: maxTokens,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.choices?.[0]?.message?.content || 'Sorry, I could not process your request.';
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: aiResponse,
          isUser: false,
          timestamp: new Date(),
          model: selectedModel.name,
          responseTime: endTime - startTime,
          tokens: data.usage?.total_tokens || aiResponse.split(' ').length,
        };
        
        setConversations(prev => prev.map(c => 
          c.id === currentConversation 
            ? { 
                ...c, 
                messages: [...c.messages, aiMessage],
                updatedAt: new Date()
              }
            : c
        ));

        if (autoSpeak) {
          speakText(aiResponse);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, there was an error processing your request. Please try again.',
        isUser: false,
        timestamp: new Date(),
        model: selectedModel.name,
      };
      
      setConversations(prev => prev.map(c => 
        c.id === currentConversation 
          ? { 
              ...c, 
              messages: [...c.messages, errorMessage],
              updatedAt: new Date()
            }
          : c
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  const speakText = async (text: string) => {
    try {
      const response = await fetch('https://api.cartesia.ai/tts/bytes', {
        method: 'POST',
        headers: {
          'Cartesia-Version': '2024-06-10',
          'X-API-Key': 'sk_car_CTLtgso1amJi6k81JmNo5J',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model_id: 'sonic-english',
          transcript: text.substring(0, 500),
          voice: {
            mode: 'id',
            id: 'a0e99841-438c-4a64-b679-ae501e7d6091',
          },
          output_format: {
            container: 'wav',
            encoding: 'pcm_f32le',
            sample_rate: 22050,
          },
        }),
      });

      if (response.ok) {
        const audioBuffer = await response.arrayBuffer();
        const audioContext = new AudioContext();
        const audioData = await audioContext.decodeAudioData(audioBuffer);
        const source = audioContext.createBufferSource();
        source.buffer = audioData;
        source.connect(audioContext.destination);
        source.start();
      }
    } catch (error) {
      console.error('Error with TTS:', error);
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Voice recording implementation would go here
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const rateMessage = (messageId: string, rating: 'up' | 'down') => {
    setConversations(prev => prev.map(c => 
      c.id === currentConversation 
        ? {
            ...c,
            messages: c.messages.map(m => 
              m.id === messageId 
                ? { ...m, rating: m.rating === rating ? null : rating }
                : m
            )
          }
        : c
    ));
  };

  const bookmarkMessage = (messageId: string) => {
    setConversations(prev => prev.map(c => 
      c.id === currentConversation 
        ? {
            ...c,
            messages: c.messages.map(m => 
              m.id === messageId 
                ? { ...m, bookmarked: !m.bookmarked }
                : m
            )
          }
        : c
    ));
  };

  const editMessage = (messageId: string, newText: string) => {
    setConversations(prev => prev.map(c => 
      c.id === currentConversation 
        ? {
            ...c,
            messages: c.messages.map(m => 
              m.id === messageId 
                ? { 
                    ...m, 
                    originalText: m.originalText || m.text,
                    text: newText,
                    edited: true
                  }
                : m
            )
          }
        : c
    ));
    setEditingMessage(null);
    setEditText('');
  };

  const deleteMessage = (messageId: string) => {
    setConversations(prev => prev.map(c => 
      c.id === currentConversation 
        ? {
            ...c,
            messages: c.messages.filter(m => m.id !== messageId)
          }
        : c
    ));
  };

  const exportConversation = () => {
    const conversation = conversations.find(c => c.id === currentConversation);
    if (!conversation) return;

    const exportData = {
      title: conversation.title,
      messages: conversation.messages,
      createdAt: conversation.createdAt,
      model: selectedModel.name,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${conversation.title}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredModels = aiModels.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         model.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || model.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const currentMessages = getCurrentMessages();
  const totalTokens = currentMessages.reduce((sum, msg) => sum + (msg.tokens || 0), 0);
  const avgResponseTime = currentMessages
    .filter(msg => !msg.isUser && msg.responseTime)
    .reduce((sum, msg, _, arr) => sum + (msg.responseTime || 0) / arr.length, 0);

  return (
    <div className={`min-h-screen transition-all duration-700 ${currentTheme.bg} ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <div className="container mx-auto px-4 py-6 max-w-7xl h-screen flex flex-col">
        {/* Header */}
        <div className={`${currentTheme.card} rounded-2xl p-6 mb-6 border flex-shrink-0`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${currentTheme.text}`}>
                  Vishwakarma AI
                </h1>
                <p className={`text-sm ${currentTheme.textSecondary}`}>
                  Created by Vishwakarma Industries • Trained by NeuroX Group • 2025
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* Stats */}
              {showStats && currentMessages.length > 0 && (
                <div className={`text-xs ${currentTheme.textSecondary} mr-4`}>
                  <div>Messages: {currentMessages.length}</div>
                  <div>Tokens: {totalTokens}</div>
                  <div>Avg Response: {Math.round(avgResponseTime)}ms</div>
                </div>
              )}
              
              {/* Theme Switcher */}
              <div className="flex items-center space-x-1">
                {(Object.keys(themes) as Theme[]).map((themeKey) => (
                  <button
                    key={themeKey}
                    onClick={() => setTheme(themeKey)}
                    className={`p-2 rounded-lg transition-all ${
                      theme === themeKey
                        ? 'bg-white/20 scale-110'
                        : 'hover:bg-white/10'
                    }`}
                    title={themes[themeKey].name}
                  >
                    {themes[themeKey].icon}
                  </button>
                ))}
              </div>
              
              {/* Action Buttons */}
              <button
                onClick={() => setShowConversations(!showConversations)}
                className={`p-2 rounded-lg hover:bg-white/10 transition-all ${currentTheme.text}`}
                title="Conversations"
              >
                <MessageSquare className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setShowStats(!showStats)}
                className={`p-2 rounded-lg hover:bg-white/10 transition-all ${currentTheme.text}`}
                title="Statistics"
              >
                <Database className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2 rounded-lg hover:bg-white/10 transition-all ${currentTheme.text}`}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              </button>
              
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-lg hover:bg-white/10 transition-all ${currentTheme.text}`}
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 gap-6 min-h-0">
          {/* Conversations Sidebar */}
          {showConversations && (
            <div className={`${currentTheme.card} rounded-2xl p-4 border w-80 flex-shrink-0 flex flex-col`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${currentTheme.text}`}>Conversations</h3>
                <button
                  onClick={createNewConversation}
                  className={`p-2 rounded-lg hover:bg-white/10 transition-all ${currentTheme.text}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setCurrentConversation(conversation.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      currentConversation === conversation.id
                        ? 'bg-white/20'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <div className={`font-medium text-sm ${currentTheme.text} truncate`}>
                      {conversation.title}
                    </div>
                    <div className={`text-xs ${currentTheme.textSecondary} mt-1`}>
                      {conversation.messages.length} messages • {conversation.updatedAt.toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Settings Panel */}
            {showSettings && (
              <div className={`${currentTheme.card} rounded-2xl p-6 mb-6 border`}>
                <h3 className={`text-lg font-semibold mb-4 ${currentTheme.text}`}>Advanced Settings</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Model Selection */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${currentTheme.text}`}>
                      AI Model
                    </label>
                    
                    {/* Search and Filter */}
                    <div className="flex gap-2 mb-3">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search models..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className={`w-full pl-10 pr-3 py-2 rounded-lg border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all text-sm`}
                        />
                      </div>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className={`px-3 py-2 rounded-lg border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all text-sm`}
                      >
                        <option value="all">All Categories</option>
                        <option value="general">General</option>
                        <option value="coding">Coding</option>
                        <option value="creative">Creative</option>
                        <option value="analytical">Analytical</option>
                        <option value="experimental">Experimental</option>
                      </select>
                    </div>
                    
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {filteredModels.map((model) => (
                        <div
                          key={model.id}
                          onClick={() => setSelectedModel(model)}
                          className={`p-3 rounded-lg cursor-pointer transition-all border ${
                            selectedModel.id === model.id
                              ? 'bg-white/20 border-purple-400/50'
                              : 'hover:bg-white/10 border-transparent'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            {model.icon}
                            <div className="flex-1">
                              <div className={`font-medium text-sm ${currentTheme.text}`}>
                                {model.name}
                              </div>
                              <div className={`text-xs ${currentTheme.textSecondary}`}>
                                {model.description}
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {model.capabilities.map((cap) => (
                                  <span
                                    key={cap}
                                    className={`text-xs px-2 py-1 rounded-full bg-white/10 ${currentTheme.textSecondary}`}
                                  >
                                    {cap}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Advanced Parameters */}
                  <div className="space-y-4">
                    {/* System Prompt */}
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${currentTheme.text}`}>
                        System Prompt Type
                      </label>
                      <select
                        value={selectedPromptType}
                        onChange={(e) => {
                          setSelectedPromptType(e.target.value);
                          setSystemPrompt(systemPrompts[e.target.value as keyof typeof systemPrompts]);
                        }}
                        className={`w-full p-3 rounded-lg border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all`}
                      >
                        <option value="default">Default Assistant</option>
                        <option value="creative">Creative Assistant</option>
                        <option value="technical">Technical Expert</option>
                        <option value="analytical">Analytical Thinker</option>
                        <option value="casual">Casual Friend</option>
                        <option value="professional">Professional</option>
                      </select>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-2 ${currentTheme.text}`}>
                        Custom System Prompt
                      </label>
                      <textarea
                        value={systemPrompt}
                        onChange={(e) => setSystemPrompt(e.target.value)}
                        className={`w-full p-3 rounded-lg border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all`}
                        rows={3}
                        placeholder="Enter custom system prompt..."
                      />
                    </div>

                    {/* Temperature */}
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${currentTheme.text}`}>
                        Temperature: {temperature}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={temperature}
                        onChange={(e) => setTemperature(parseFloat(e.target.value))}
                        className="w-full"
                      />
                      <div className={`text-xs ${currentTheme.textSecondary} mt-1`}>
                        Lower = more focused, Higher = more creative
                      </div>
                    </div>

                    {/* Max Tokens */}
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${currentTheme.text}`}>
                        Max Tokens: {maxTokens}
                      </label>
                      <input
                        type="range"
                        min="256"
                        max="8192"
                        step="256"
                        value={maxTokens}
                        onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    {/* Auto-speak */}
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="autoSpeak"
                        checked={autoSpeak}
                        onChange={(e) => setAutoSpeak(e.target.checked)}
                        className="rounded"
                      />
                      <label htmlFor="autoSpeak" className={`text-sm ${currentTheme.text}`}>
                        Auto-speak AI responses
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chat Messages */}
            <div className={`${currentTheme.card} rounded-2xl p-6 border flex-1 overflow-y-auto mb-6`}>
              {currentMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Sparkles className={`w-12 h-12 mx-auto mb-4 ${currentTheme.textSecondary}`} />
                    <h3 className={`text-lg font-medium mb-2 ${currentTheme.text}`}>
                      Welcome to Vishwakarma AI
                    </h3>
                    <p className={`${currentTheme.textSecondary} mb-4`}>
                      Start a conversation with our advanced AI models
                    </p>
                    <button
                      onClick={createNewConversation}
                      className={`px-4 py-2 rounded-lg ${currentTheme.button} text-white transition-all`}
                    >
                      Start New Conversation
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {currentMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-4xl w-full px-6 py-4 rounded-2xl border ${
                          message.isUser ? currentTheme.userMessage : currentTheme.aiMessage
                        } backdrop-blur-sm`}
                      >
                        {/* Message Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            {message.isUser ? (
                              <User className="w-4 h-4" />
                            ) : (
                              <Bot className="w-4 h-4" />
                            )}
                            <span className={`text-sm font-medium ${currentTheme.text}`}>
                              {message.isUser ? 'You' : message.model || 'AI'}
                            </span>
                            {message.edited && (
                              <span className={`text-xs ${currentTheme.textSecondary}`}>
                                (edited)
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <span className={`text-xs ${currentTheme.textSecondary}`}>
                              {message.timestamp.toLocaleTimeString()}
                            </span>
                            {message.responseTime && (
                              <span className={`text-xs ${currentTheme.textSecondary}`}>
                                • {message.responseTime}ms
                              </span>
                            )}
                            {message.tokens && (
                              <span className={`text-xs ${currentTheme.textSecondary}`}>
                                • {message.tokens} tokens
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Message Content */}
                        {editingMessage === message.id ? (
                          <div className="space-y-3">
                            <textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className={`w-full p-3 rounded-lg border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all`}
                              rows={3}
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={() => editMessage(message.id, editText)}
                                className={`px-3 py-1 rounded-lg ${currentTheme.button} text-white text-sm`}
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setEditingMessage(null);
                                  setEditText('');
                                }}
                                className={`px-3 py-1 rounded-lg bg-gray-500 hover:bg-gray-600 text-white text-sm`}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className={`text-sm ${currentTheme.text} whitespace-pre-wrap leading-relaxed`}>
                            {message.text}
                          </div>
                        )}

                        {/* Message Actions */}
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => copyMessage(message.text)}
                              className={`p-1 rounded hover:bg-white/10 transition-all ${currentTheme.textSecondary} hover:${currentTheme.text}`}
                              title="Copy"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            
                            {!message.isUser && (
                              <button
                                onClick={() => speakText(message.text)}
                                className={`p-1 rounded hover:bg-white/10 transition-all ${currentTheme.textSecondary} hover:${currentTheme.text}`}
                                title="Speak"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            )}
                            
                            <button
                              onClick={() => {
                                setEditingMessage(message.id);
                                setEditText(message.text);
                              }}
                              className={`p-1 rounded hover:bg-white/10 transition-all ${currentTheme.textSecondary} hover:${currentTheme.text}`}
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => bookmarkMessage(message.id)}
                              className={`p-1 rounded hover:bg-white/10 transition-all ${
                                message.bookmarked ? currentTheme.accent : currentTheme.textSecondary
                              }`}
                              title="Bookmark"
                            >
                              <Bookmark className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => deleteMessage(message.id)}
                              className={`p-1 rounded hover:bg-white/10 transition-all ${currentTheme.textSecondary} hover:${currentTheme.error}`}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {!message.isUser && (
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => rateMessage(message.id, 'up')}
                                className={`p-1 rounded hover:bg-white/10 transition-all ${
                                  message.rating === 'up' ? currentTheme.success : currentTheme.textSecondary
                                }`}
                                title="Good response"
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => rateMessage(message.id, 'down')}
                                className={`p-1 rounded hover:bg-white/10 transition-all ${
                                  message.rating === 'down' ? currentTheme.error : currentTheme.textSecondary
                                }`}
                                title="Poor response"
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className={`px-6 py-4 rounded-2xl border ${currentTheme.aiMessage} backdrop-blur-sm max-w-xs`}>
                        <div className="flex items-center space-x-3">
                          <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
                          <span className={`text-sm ${currentTheme.textSecondary}`}>
                            {selectedModel.name} is thinking...
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className={`${currentTheme.card} rounded-2xl p-4 border flex-shrink-0`}>
              <div className="flex items-end space-x-3">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`p-3 rounded-xl transition-all flex-shrink-0 ${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600 text-white scale-110' 
                      : `bg-white/10 hover:bg-white/20 ${currentTheme.text}`
                  }`}
                  title={isRecording ? "Stop Recording" : "Start Recording"}
                >
                  {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                
                <div className="flex-1">
                  <textarea
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    placeholder="Ask Vishwakarma AI anything... (Shift+Enter for new line)"
                    className={`w-full p-3 rounded-xl border ${currentTheme.input} focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-gray-400 resize-none`}
                    rows={1}
                    style={{ minHeight: '48px', maxHeight: '120px' }}
                    disabled={isLoading}
                  />
                </div>
                
                <div className="flex space-x-2 flex-shrink-0">
                  {currentConversation && (
                    <button
                      type="button"
                      onClick={exportConversation}
                      className={`p-3 rounded-xl bg-white/10 hover:bg-white/20 ${currentTheme.text} transition-all`}
                      title="Export Conversation"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  )}
                  
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isLoading}
                    className={`p-3 rounded-xl text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${currentTheme.button}`}
                    title="Send Message"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                <div className={`text-xs ${currentTheme.textSecondary} flex items-center space-x-4`}>
                  <span>Model: {selectedModel.name}</span>
                  <span>•</span>
                  <span>{selectedModel.description}</span>
                  <span>•</span>
                  <span>Max: {selectedModel.maxTokens} tokens</span>
                </div>
                <div className={`text-xs ${currentTheme.textSecondary} flex items-center space-x-2`}>
                  {currentMessages.length > 0 && (
                    <>
                      <span>{currentMessages.length} messages</span>
                      <span>•</span>
                    </>
                  )}
                  <span>Temp: {temperature}</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;