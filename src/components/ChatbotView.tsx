import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  RefreshCw,
  HelpCircle,
  Lightbulb,
  Bot,
  User,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { StudentProfile, ChatMessage } from '../types';

interface ChatbotViewProps {
  profile: StudentProfile | null;
  opportunityText?: string;
  onSaveProfile: (updated: Partial<StudentProfile>) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateToProfile?: () => void;
  onNavigateToAnalyzer?: () => void;
}

export const ChatbotView: React.FC<ChatbotViewProps> = ({
  profile,
  opportunityText,
  onSaveProfile,
  showToast,
  onNavigateToProfile,
  onNavigateToAnalyzer,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Identify parameter status
  const paramStatus = {
    educationLevel: profile?.educationLevel && profile.educationLevel !== 'Unspecified' ? profile.educationLevel : null,
    skills: profile?.skills && profile.skills.length > 0 ? profile.skills : null,
    fieldOfStudy: profile?.fieldOfStudy && profile.fieldOfStudy !== 'Unspecified' ? profile.fieldOfStudy : null,
    countryOrGoal: (profile?.country && profile.country !== 'Unspecified') || (profile?.careerGoals && profile.careerGoals !== 'Unspecified') ? `${profile?.country || ''} ${profile?.careerGoals ? `- ${profile.careerGoals}` : ''}`.trim() : null,
    specificCourse: profile?.fieldOfStudy ? `${profile.fieldOfStudy} (Optional)` : null,
  };

  const isAllRequiredFulfilled = Boolean(
    paramStatus.educationLevel &&
    paramStatus.skills &&
    paramStatus.fieldOfStudy &&
    paramStatus.countryOrGoal
  );

  // Identify incomplete profile fields
  const getIncompleteFields = (prof: StudentProfile | null) => {
    if (!prof) return ['Education Level', 'Skills', 'Interests / Field of Study', 'Career Goal / Target Country'];
    const fields: string[] = [];
    if (!prof.educationLevel || prof.educationLevel === 'Unspecified') fields.push('Education Level');
    if (!prof.skills || prof.skills.length === 0) fields.push('Skills');
    if (!prof.fieldOfStudy || prof.fieldOfStudy === 'Unspecified') fields.push('Interests / Field of Study');
    if ((!prof.country || prof.country === 'Unspecified') && (!prof.careerGoals || prof.careerGoals === 'Unspecified')) {
      fields.push('Career Goal / Target Country');
    }
    return fields;
  };

  const incompleteFields = getIncompleteFields(profile);

  // Initialize initial message from AI Assistant on component mount
  useEffect(() => {
    if (messages.length === 0) {
      let welcomeContent = `Hello ${profile?.name || 'student'}! What are you looking for today?`;

      if (incompleteFields.length > 0) {
        welcomeContent += `\n\n⚠️ **Parameters Detector Alert**: Before I can analyze opportunities and give tailored recommendations, please confirm or provide these missing parameters first:\n`;
        incompleteFields.forEach((field) => {
          welcomeContent += `• **${field}**: Missing / Unspecified\n`;
        });
        welcomeContent += `• **Specific Course (Optional)**: Optional\n\nType your missing details or search query below!`;
      } else {
        welcomeContent += `\n\n✅ **All Parameters Fulfilled!**\nYour profile parameters are 100% complete. Tell me what scholarship, fellowship, or course you are looking for, and I will analyze eligibility and recommend related options!`;
      }

      setMessages([
        {
          id: `msg-init-${Date.now()}`,
          role: 'assistant',
          content: welcomeContent,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          incompleteFieldsDetected: incompleteFields,
        },
      ]);
    }
  }, [profile]);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Send message handler
  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          profile,
          opportunityText,
        }),
      });

      const responseText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error('Server returned an invalid non-JSON response.');
      }

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to get response from Chatbot');
      }

      const botMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        incompleteFieldsDetected: data.incompleteFieldsDetected,
        suggestedProfileUpdates: data.suggestedProfileUpdates,
        followUpQuestions: data.followUpQuestions,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      showToast('Could not send message. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Apply suggested profile updates directly from chat bubble
  const handleApplyProfileUpdates = async (updates: Partial<StudentProfile>) => {
    try {
      await onSaveProfile(updates);
      showToast('Profile parameters updated successfully!', 'success');
      
      const confirmMsg: ChatMessage = {
        id: `msg-system-${Date.now()}`,
        role: 'assistant',
        content: `🎉 **Parameters Updated!**\nI've saved your new details. I will now analyze opportunities with full accuracy and recommend related options!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
    } catch (err) {
      showToast('Failed to apply profile updates.', 'error');
    }
  };

  const quickPrompts = [
    { label: 'Search Fully Funded Master Scholarships', prompt: 'I am looking for fully funded Master scholarships in Computer Science.' },
    { label: 'Check my parameters status', prompt: 'Which required parameters are missing from my profile?' },
    { label: 'Provide my skills & target country', prompt: 'My skills are Python and AI research, and my target country is Germany.' },
    { label: 'Analyze current opportunity', prompt: 'Analyze the opportunity text I pasted and give related options.' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 1. Header Banner asking "What are you looking for?" */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 border border-emerald-500 rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden text-white space-y-6">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white shadow-inner shrink-0">
              <Bot className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase bg-white/90 text-emerald-900 border border-white/50 rounded-full flex items-center gap-1 shadow-xs">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  Opportunity Analyzer Detector
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white mt-1">
                What are you looking for? 🤔
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50 mt-1">
                Tell AI what scholarship, internship, or course you desire. We check your parameters first, then analyze and suggest related options!
              </p>
            </div>
          </div>

          {/* Detector Status Badge */}
          {isAllRequiredFulfilled ? (
            <div className="flex items-center space-x-2 bg-white/20 border border-white/30 px-3.5 py-2.5 rounded-2xl text-white text-xs shadow-sm shrink-0">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-white" />
              <div>
                <strong className="font-extrabold block text-white">Parameters Fulfilled</strong>
                <span className="text-[11px] text-emerald-100">Ready for full analysis & options</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-amber-500/20 border border-amber-300/40 px-3.5 py-2.5 rounded-2xl text-amber-100 text-xs shadow-sm shrink-0">
              <ShieldAlert className="w-5 h-5 shrink-0 text-amber-200" />
              <div>
                <strong className="font-extrabold block text-white">{incompleteFields.length} Parameters Missing</strong>
                <span className="text-[11px] text-amber-100">AI will ask missing info first</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Opportunity Analyzer Detector Parameter Status Grid */}
        <div className="pt-4 border-t border-white/20 relative z-10 space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-50 font-semibold">
            <span>Opportunity Analyzer Parameter Checklist:</span>
            <span className="text-[11px] text-white/90 font-bold">AI auto-verifies before searching</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {/* Education Level */}
            <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${paramStatus.educationLevel ? 'bg-white/15 border-white/30 text-white' : 'bg-amber-500/20 border-amber-300/40 text-amber-100'}`}>
              <span className="text-[10px] text-emerald-100 font-bold uppercase">🎓 Education Level</span>
              <span className="font-extrabold text-white truncate mt-1">{paramStatus.educationLevel || 'Missing'}</span>
            </div>

            {/* Skills */}
            <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${paramStatus.skills ? 'bg-white/15 border-white/30 text-white' : 'bg-amber-500/20 border-amber-300/40 text-amber-100'}`}>
              <span className="text-[10px] text-emerald-100 font-bold uppercase">💡 Skills</span>
              <span className="font-extrabold text-white truncate mt-1">{paramStatus.skills ? `${paramStatus.skills.length} Listed` : 'Missing'}</span>
            </div>

            {/* Interests / Field */}
            <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${paramStatus.fieldOfStudy ? 'bg-white/15 border-white/30 text-white' : 'bg-amber-500/20 border-amber-300/40 text-amber-100'}`}>
              <span className="text-[10px] text-emerald-100 font-bold uppercase">🎯 Field / Interests</span>
              <span className="font-extrabold text-white truncate mt-1">{paramStatus.fieldOfStudy || 'Missing'}</span>
            </div>

            {/* Career Goal / Country */}
            <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${paramStatus.countryOrGoal ? 'bg-white/15 border-white/30 text-white' : 'bg-amber-500/20 border-amber-300/40 text-amber-100'}`}>
              <span className="text-[10px] text-emerald-100 font-bold uppercase">🚀 Goal / Country</span>
              <span className="font-extrabold text-white truncate mt-1">{paramStatus.countryOrGoal || 'Missing'}</span>
            </div>

            {/* Specific Course (Optional) */}
            <div className="p-2.5 rounded-xl border bg-white/15 border-white/30 text-white col-span-2 sm:col-span-1">
              <span className="text-[10px] text-emerald-100 font-bold uppercase">📚 Course (Optional)</span>
              <span className="font-extrabold text-white truncate mt-1 block">{paramStatus.specificCourse || 'Optional'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[600px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar bg-slate-50/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-emerald-100 border border-emerald-200 text-emerald-800'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      isUser
                        ? 'bg-emerald-500 text-white rounded-tr-xs font-medium'
                        : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-tl-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {/* Suggested Profile Updates Action Card */}
                    {msg.suggestedProfileUpdates && Object.keys(msg.suggestedProfileUpdates).length > 0 && (
                      <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
                        <div className="flex items-center space-x-2 text-emerald-800 font-bold">
                          <UserCheck className="w-4 h-4 text-emerald-600" />
                          <span>Detected Profile Updates:</span>
                        </div>
                        <ul className="space-y-1 text-slate-700">
                          {Object.entries(msg.suggestedProfileUpdates).map(([key, val]) => (
                            <li key={key} className="flex items-center justify-between">
                              <span className="capitalize font-medium text-slate-500">{key}:</span>
                              <span className="font-bold text-slate-900">{String(val)}</span>
                            </li>
                          ))}
                        </ul>
                        <button
                          onClick={() => handleApplyProfileUpdates(msg.suggestedProfileUpdates!)}
                          className="w-full mt-2 py-2 px-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-lg shadow-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Save to My Profile Now</span>
                        </button>
                      </div>
                    )}

                    {/* Interactive Probing Follow-Up Questions */}
                    {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                        <p className="text-[11px] font-extrabold text-amber-800 flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>AI Probing Questions (Click to Answer):</span>
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.followUpQuestions.map((q, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() => handleSendMessage(q)}
                              disabled={loading}
                              className="text-left text-xs bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 px-3 py-1.5 rounded-xl border border-slate-200 transition-all flex items-center space-x-1.5 group disabled:opacity-50 cursor-pointer"
                            >
                              <span>{q}</span>
                              <ArrowRight className="w-3 h-3 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`text-[10px] text-slate-400 font-medium px-1 ${
                      isUser ? 'text-right' : 'text-left'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center space-x-3 text-slate-500 font-semibold">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-white border border-slate-200 p-3.5 rounded-2xl text-xs flex items-center space-x-2 text-slate-700 font-medium shadow-xs">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Checking profile completeness & analyzing request...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center space-x-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-slate-600 shrink-0 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
            Quick Ask:
          </span>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(qp.prompt)}
              disabled={loading}
              className="text-xs bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 px-3 py-1 rounded-full border border-slate-200 hover:border-emerald-300 whitespace-nowrap transition-colors shrink-0 disabled:opacity-50 font-semibold cursor-pointer"
            >
              {qp.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center space-x-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="What are you looking for? (e.g., Master's in AI, Germany scholarships...)"
            disabled={loading}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-medium transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || loading}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white px-5 py-3 rounded-xl font-extrabold text-sm flex items-center space-x-2 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
