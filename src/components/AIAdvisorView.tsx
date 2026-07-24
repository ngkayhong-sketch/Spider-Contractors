import React, { useState } from 'react';
import { AIAnalysisResult, BusinessModelCanvas, ChatMessage } from '../types';
import {
  Sparkles,
  Bot,
  Send,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Zap,
  TrendingUp,
  Presentation,
  ShieldAlert,
  Copy,
  Check,
  Building,
} from 'lucide-react';

interface AIAdvisorViewProps {
  canvas: BusinessModelCanvas;
}

export const AIAdvisorView: React.FC<AIAdvisorViewProps> = ({ canvas }) => {
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [pitchResult, setPitchResult] = useState<{ investorPitch?: string; customerPitch?: string; partnerPitch?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      role: 'assistant',
      content: `Hello! I am your AI Strategy Advisor for **${canvas.title}**. Ask me anything about go-to-market strategies, unit economics, scaling to construction clients, or timesheet OCR technology!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleRunAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/analyze-bmc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ canvasData: canvas, promptType: 'full' }),
      });
      const data = await res.json();
      if (data.success) {
        setAnalysisResult(data.data);
      } else {
        setError(data.error || 'Failed to generate AI analysis.');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to AI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePitches = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/analyze-bmc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ canvasData: canvas, promptType: 'pitch' }),
      });
      const data = await res.json();
      if (data.success) {
        setPitchResult(data.data);
      } else {
        setError(data.error || 'Failed to generate pitches.');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to AI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || chatLoading) return;

    const userText = inputMsg.trim();
    setInputMsg('');

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...chatMessages, newMsg];
    setChatMessages(updatedHistory);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
          canvasData: canvas,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: `Error: ${data.error || 'Failed to answer.'}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: `Error connecting to AI server: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* AI Strategy Advisor Header */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-600" /> Powered by Gemini 3.6 Flash
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 mt-1">
              AI Strategy Advisor & Pitch Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Deep AI reasoning over your Business Model Canvas dataset to generate SWOT matrix, risk mitigations, sales scripts, and strategic recommendations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunAnalysis}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium shadow-2xs transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Generate SWOT & Strategic Audit</span>
            </button>

            <button
              onClick={handleGeneratePitches}
              disabled={loading}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium border border-slate-200 shadow-2xs transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Presentation className="w-3.5 h-3.5 text-slate-500" />}
              <span>Draft Elevator Pitches</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generated Pitches Panel if present */}
      {pitchResult && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Presentation className="w-5 h-5 text-amber-500" />
            <span>AI-Generated Elevator Pitches</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Investor Pitch */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-indigo-700 uppercase tracking-wider">Investor Pitch</span>
                <button
                  onClick={() => copyToClipboard(pitchResult.investorPitch || '', 'investor')}
                  className="p-1 text-slate-500 hover:text-slate-800 rounded"
                >
                  {copiedKey === 'investor' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">{pitchResult.investorPitch}</p>
            </div>

            {/* Customer Pitch */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-emerald-700 uppercase tracking-wider">Customer Pitch</span>
                <button
                  onClick={() => copyToClipboard(pitchResult.customerPitch || '', 'customer')}
                  className="p-1 text-slate-500 hover:text-slate-800 rounded"
                >
                  {copiedKey === 'customer' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">{pitchResult.customerPitch}</p>
            </div>

            {/* Partner Pitch */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-amber-700 uppercase tracking-wider">Partner Pitch</span>
                <button
                  onClick={() => copyToClipboard(pitchResult.partnerPitch || '', 'partner')}
                  className="p-1 text-slate-500 hover:text-slate-800 rounded"
                >
                  {copiedKey === 'partner' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">{pitchResult.partnerPitch}</p>
            </div>
          </div>
        </div>
      )}

      {/* SWOT & Strategic Audit Output */}
      {analysisResult && (
        <div className="space-y-6">
          {/* SWOT Grid */}
          {analysisResult.swot && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-600" />
                <span>SWOT Analysis Matrix</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                  <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" /> Strengths
                  </h4>
                  <ul className="space-y-1 text-xs text-emerald-950 list-disc list-inside">
                    {analysisResult.swot.strengths?.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                  <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" /> Weaknesses
                  </h4>
                  <ul className="space-y-1 text-xs text-amber-950 list-disc list-inside">
                    {analysisResult.swot.weaknesses?.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>

                {/* Opportunities */}
                <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-xl space-y-2">
                  <h4 className="font-bold text-sky-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-sky-600" /> Opportunities
                  </h4>
                  <ul className="space-y-1 text-xs text-sky-950 list-disc list-inside">
                    {analysisResult.swot.opportunities?.map((o, idx) => (
                      <li key={idx}>{o}</li>
                    ))}
                  </ul>
                </div>

                {/* Threats */}
                <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-xl space-y-2">
                  <h4 className="font-bold text-rose-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-600" /> Threats
                  </h4>
                  <ul className="space-y-1 text-xs text-rose-950 list-disc list-inside">
                    {analysisResult.swot.threats?.map((t, idx) => (
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Value Prop Feedback & Growth Advice */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Value Proposition Feedback */}
            {analysisResult.valuePropFeedback && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Value Proposition Critique</h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {analysisResult.valuePropFeedback}
                </p>
              </div>
            )}

            {/* Growth Strategies */}
            {analysisResult.growthAdvice && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Actionable Scaling Playbook</h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {analysisResult.growthAdvice.map((strat, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 font-bold rounded text-[10px]">
                        #{idx + 1}
                      </span>
                      <span>{strat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Risk Factors & Mitigations */}
          {analysisResult.riskFactors && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Risk Assessment & Mitigation Matrix</span>
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-900 uppercase text-[10px] tracking-wider font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Identified Risk</th>
                      <th className="py-2.5 px-3">Impact Level</th>
                      <th className="py-2.5 px-3">Recommended Mitigation Strategy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analysisResult.riskFactors.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80">
                        <td className="py-2 px-3 font-semibold text-slate-900">{r.risk}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              r.impact === 'High'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : r.impact === 'Medium'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-800 border border-slate-200'
                            }`}
                          >
                            {r.impact}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-700">{r.mitigation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive AI Chat Assistant Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[520px]">
        {/* Chat Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Interactive Strategyzer Chatbot</h3>
              <p className="text-[11px] text-slate-300">Ask questions regarding your canvas, pricing models, or client acquisition</p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold">
            Active Context
          </span>
        </div>

        {/* Chat Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-xs'
                    : 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1 opacity-75 text-[10px]">
                  <span className="font-bold uppercase tracking-wider">
                    {msg.role === 'user' ? 'You' : 'AI Advisor'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex items-center space-x-2 text-xs text-slate-500 p-2 bg-white rounded-xl border border-slate-200 w-fit">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Analyzing Business Model Canvas...</span>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <form onSubmit={handleSendChatMessage} className="p-3 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Ask AI: e.g. How to overcome client hesitation on hardcopy timesheets?"
            className="flex-1 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 focus:bg-white"
          />
          <button
            type="submit"
            disabled={!inputMsg.trim() || chatLoading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition-colors disabled:opacity-50 flex items-center space-x-1"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
