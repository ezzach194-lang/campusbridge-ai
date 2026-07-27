import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, Sparkles, AlertCircle, ShieldAlert, UserCheck, Minimize2 } from 'lucide-react';
import { StudentProfile, ChatMessage } from '../types';

interface ChatWidgetProps {
  profile: StudentProfile | null;
  opportunityText?: string;
  onSaveProfile: (updated: Partial<StudentProfile>) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({
  profile,
  opportunityText,
  onSaveProfile,
  showToast,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Identify missing profile fields
  const getIncompleteFields = (prof: StudentProfile | null) => {
    if (!prof) return ['Country', 'Education Level', 'Field of Study', 'Skills', 'Career Goals'];
    const fields: string[] = [];
    if (!prof.country || prof.country === 'Unspecified') fields.push('Country');
    if (!prof.educationLevel || prof.educationLevel === 'Unspecified') fields.push('Education Level');
    if (!prof.fieldOfStudy || prof.fieldOfStudy === 'Unspecified') fields.push('Field of Study');
    if (!prof.skills || prof.skills.length === 0) fields.push('Skills');
    if (!prof.careerGoals || prof.careerGoals === 'Unspecified') fields.push('Career Goals');
    return fields;
  };

  const incompleteFields = getIncompleteFields(profile);

  // Initialize chatbot welcome message when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      let welcomeContent = `Hi ${profile?.name || 'there'}! I'm your **CampusBridge AI Chatbot**.`;

      if (incompleteFields.length > 0) {
        welcomeContent += `\n\n⚠️ I noticed your profile has **${incompleteFields.length} missing field(s)**:\n`;
        incompleteFields.forEach((f) => {
          welcomeContent += `• ${f}\n`;
        });
        welcomeContent += `\nTell me these details right here and I'll update your profile!`;
      } else {
        welcomeContent += `\n\nYour profile is complete! Ask me anything about scholarships, eligibility, or application tips.`;
      }

      setMessages([
        {
          id: `msg-widget-${Date.now()}`,
          role: 'assistant',
          content: welcomeContent,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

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
        throw new Error(data.error || 'Failed to get chat response');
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
    } catch (err) {
      showToast('Could not send message.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyProfileUpdates = async (updates: Partial<StudentProfile>) => {
    try {
      await onSaveProfile(updates);
      showToast('Profile updated from AI chatbot!', 'success');
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-sys-${Date.now()}`,
          role: 'assistant',
          content: '🎉 Profile updated successfully! Your match calculations will now be updated.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      showToast('Failed to apply profile updates.', 'error');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Expanded Floating Chat Panel */}
      {isOpen ? (
        <div className="w-[360px] sm:w-[420px] h-[520px] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between text-white">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-sm text-white">CampusBridge AI</span>
                  <span className="px-1.5 py-0.2 text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                    Bot
                  </span>
                </div>
                <p className="text-[10px] text-slate-300">Asks for missing information</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close chatbot widget"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Incomplete Banner inside drawer */}
          {incompleteFields.length > 0 && (
            <div className="bg-amber-50 border-b border-amber-200 px-3.5 py-2 flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-[11px]">
                  <strong>Incomplete profile:</strong> {incompleteFields.join(', ')}
                </span>
              </div>
            </div>
          )}

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar bg-slate-50/50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2 ${
                    isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed max-w-[85%] ${
                      isUser
                        ? 'bg-emerald-500 text-white rounded-tr-xs font-medium'
                        : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-tl-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {msg.suggestedProfileUpdates && Object.keys(msg.suggestedProfileUpdates).length > 0 && (
                      <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] space-y-1.5">
                        <div className="font-bold text-emerald-800 flex items-center space-x-1">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Suggest Profile Update:</span>
                        </div>
                        {Object.entries(msg.suggestedProfileUpdates).map(([k, v]) => (
                          <div key={k} className="flex justify-between text-slate-700">
                            <span className="capitalize text-slate-500">{k}:</span>
                            <span className="font-bold text-slate-900">{String(v)}</span>
                          </div>
                        ))}
                        <button
                          onClick={() => handleApplyProfileUpdates(msg.suggestedProfileUpdates!)}
                          className="w-full mt-1.5 py-1.5 px-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded text-[11px] flex items-center justify-center space-x-1 cursor-pointer transition-colors shadow-xs"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Update Profile</span>
                        </button>
                      </div>
                    )}

                    {/* Interactive Probing Follow-Up Questions */}
                    {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200 space-y-1.5">
                        <p className="text-[10px] font-bold text-amber-800">Further Probing Questions:</p>
                        <div className="flex flex-col gap-1">
                          {msg.followUpQuestions.map((q, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() => handleSendMessage(q)}
                              disabled={loading}
                              className="text-left text-[11px] bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 px-2.5 py-1 rounded-lg border border-slate-200 transition-all truncate cursor-pointer"
                            >
                              👉 {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
                <Bot className="w-4 h-4 text-emerald-600 animate-spin" />
                <span>AI Chatbot is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center space-x-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type missing info or questions..."
              disabled={loading}
              className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-medium"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim() || loading}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white p-2 rounded-lg transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Floating Button Widget */
        <button
          onClick={() => setIsOpen(true)}
          className="relative bg-emerald-500 hover:bg-emerald-600 text-white p-3.5 rounded-full shadow-xl flex items-center justify-center group transition-transform duration-200 hover:scale-105 active:scale-95 border border-emerald-400 cursor-pointer"
          aria-label="Open AI Chatbot Assistant"
        >
          <Bot className="w-6 h-6 text-white" />
          
          {/* Badge indicator if missing fields exist */}
          {incompleteFields.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white font-extrabold text-[10px] rounded-full flex items-center justify-center border-2 border-white animate-bounce">
              {incompleteFields.length}
            </span>
          )}

          {/* Hover Tooltip */}
          <span className="absolute right-14 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-xl whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-medium">
            {incompleteFields.length > 0
              ? `AI Chatbot (${incompleteFields.length} incomplete fields)`
              : 'Chat with AI Assistant'}
          </span>
        </button>
      )}
    </div>
  );
};
