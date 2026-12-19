import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Send } from 'lucide-react';

interface DemoScenario {
  id: string;
  label: string;
  assistantName: string;
  description: string;
  greeting: string;
  prompts: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citation?: string;
  cta?: { label: string; to: string };
}

const SCENARIOS: DemoScenario[] = [
  {
    id: 'qualification',
    label: 'Lead Qualification',
    assistantName: 'VendorsBrain Intake Agent',
    description: 'Scores inbound prospects, recommends an engagement tier, and routes bookings straight into your CRM and Zapier.',
    greeting:
      'Welcome to VendorsBrain. Tell me which process or growth channel you want to improve, and I will outline the right scope and timeline.',
    prompts: [
      'We want to automate invoice processing',
      'How much does an LLM chatbot cost?',
      'What is your typical delivery timeline?',
    ],
  },
  {
    id: 'support',
    label: 'Support Triage',
    assistantName: 'Meridian Merchant Concierge',
    description: 'Answers policy and API questions using strictly indexed knowledge with automatic citations and warm escalation.',
    greeting:
      'Hi there—I am a sample RAG concierge grounded in merchant payout and KYC policies. Ask me a question to inspect how citations work.',
    prompts: [
      'When do daily payouts settle?',
      'Why is my webhook returning 401?',
      'Speak with a billing specialist',
    ],
  },
  {
    id: 'orders',
    label: 'Order & Dispatch',
    assistantName: 'Kestrel Operations Agent',
    description: 'Runs live tool calls against shipping databases and summarizes shipment status or exception holds in plain language.',
    greeting:
      'Operations assistant ready. Enter a sample shipment ID like KES-4821 or ask about delay routing.',
    prompts: [
      'Check status of shipment KES-4821',
      'How are missing bills of lading flagged?',
      'Connect this to Slack alerts',
    ],
  },
];

function generateReply(scenarioId: string, input: string): Omit<ChatMessage, 'id' | 'role'> {
  const q = input.toLowerCase();

  if (q.includes('invoice') || q.includes('document') || q.includes('ocr') || q.includes('automate')) {
    return {
      text: 'For automated invoice and document workflows, we combine multimodal OCR, schema validation against your ERP fields, and a Slack approval step for low-confidence exceptions. Most teams launch in 3–5 weeks on a Focused Sprint ($6.5k–$15k) and cut manual entry by 60–75%.',
      citation: 'Source: AI Automation Playbook · Kestrel Logistics Case Study',
      cta: { label: 'Explore AI Automation', to: '/services/ai-automation' },
    };
  }
  if (q.includes('cost') || q.includes('price') || q.includes('budget') || q.includes('how much')) {
    return {
      text: 'Grounded LLM chatbot integrations start from $5,000 for a single-channel web deployment with knowledge indexing and evaluation benchmarks. Multi-channel builds (Web + WhatsApp + CRM tool calling) typically range from $9,000 to $18,000 depending on integrations.',
      citation: 'Source: VendorsBrain Engagement Guide',
      cta: { label: 'Request tailored quote', to: '/contact?service=LLM+Chatbot+Integration' },
    };
  }
  if (q.includes('timeline') || q.includes('long') || q.includes('weeks')) {
    return {
      text: 'Week 1 covers audit and architecture. Week 2 delivers a clickable prototype wired to sample data. Weeks 3–5 finalize production integrations, guardrails, security rules, and team handover. Larger web platforms take 4–10 weeks.',
      citation: 'Source: Delivery Methodology',
      cta: { label: 'Book a 20-min call', to: '/contact' },
    };
  }
  if (q.includes('payout') || q.includes('settle')) {
    return {
      text: 'Standard merchant payouts settle within T+1 business day for verified domestic accounts, provided capture occurs before 5:00 PM EST. International wire batches clear in 2–3 business days.',
      citation: 'Source: Payout Policy §3.2 (Updated Nov 2026)',
    };
  }
  if (q.includes('401') || q.includes('webhook')) {
    return {
      text: 'HTTP 401 on webhook delivery indicates an HMAC-SHA256 signature mismatch or an expired signing secret. Verify you are computing the digest against the raw request body bytes rather than the parsed JSON object.',
      citation: 'Source: API Webhook Security Docs §2.4',
    };
  }
  if (q.includes('specialist') || q.includes('human') || q.includes('agent') || q.includes('billing')) {
    return {
      text: 'I have prepared a structured escalation summary with your conversation context and queued it for our billing desk. Would you like to share your work email on our contact page for a direct follow-up?',
      citation: 'Action: Escalation packet drafted for human handoff',
      cta: { label: 'Contact our team', to: '/contact' },
    };
  }
  if (q.includes('kes-4821') || q.includes('shipment') || q.includes('status') || q.includes('order')) {
    return {
      text: 'Shipment KES-4821 (Chicago Hub → Austin DC) departed on schedule at 06:15 CT. Current ETA is tomorrow at 14:20 CT with zero customs or dock exceptions. All 3 bills of lading are verified and attached.',
      citation: 'Tool call: tms_lookup("KES-4821") · Simulated demo record',
    };
  }
  if (q.includes('slack') || q.includes('alert') || q.includes('missing') || q.includes('bol')) {
    return {
      text: 'Whenever an inbound manifest is missing a PO number or total weight, the pipeline posts an interactive card to #dispatch-exceptions with a one-click request-resubmit button and logs the delay in Google Sheets via Zapier.',
      citation: 'Source: Exception Routing Architecture',
      cta: { label: 'See Kestrel case study', to: '/portfolio/kestrel-autonomous-dispatch' },
    };
  }
  if (q.includes('seo') || q.includes('marketing') || q.includes('ads')) {
    return {
      text: 'Our growth squad pairs Google and Meta Ads with server-side GA4/CAPI tracking and technical SEO (Schema.org + topical clusters). Recent clients saw +142% organic traffic in 6 months and 3.8x blended ROAS.',
      citation: 'Source: Northstar Health & Veloce Retail Case Studies',
      cta: { label: 'Explore SEO & AI Search', to: '/services/seo' },
    };
  }

  const fallbackByScenario: Record<string, string> = {
    qualification:
      'Thanks for sharing that context. In production, I would capture your target workflow, monthly volume, and CRM stack, then trigger a Zapier webhook to notify our solutions architect and suggest a 20-minute slot. You can pick a time directly below.',
    support:
      'I could not match that exact question to an indexed policy article with high confidence, so I will not guess. In a live deployment, I hand the transcript straight to your support team with source tags.',
    orders:
      'I can look up shipment statuses (try "KES-4821") or explain exception routing. For live accounts, this agent connects via authenticated read-only API tokens to your ERP or Shopify store.',
  };

  return {
    text: fallbackByScenario[scenarioId] || fallbackByScenario.qualification,
    citation: 'Demo sandbox · Grounded abstention enabled',
    cta: { label: 'Book a discovery call', to: '/contact' },
  };
}

export function ChatbotDemo() {
  const [activeId, setActiveId] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', role: 'assistant', text: SCENARIOS[0].greeting },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const clearReplyTimer = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  };

  useEffect(() => clearReplyTimer, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const switchScenario = (next: DemoScenario) => {
    clearReplyTimer();
    setActiveId(next.id);
    setTyping(false);
    setInputError(null);
    setMessages([{ id: `init-${next.id}`, role: 'assistant', text: next.greeting }]);
    setDraft('');
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setInputError('Please enter a message before sending.');
      return;
    }
    if (trimmed.length > 500) {
      setInputError('Please keep messages under 500 characters.');
      return;
    }
    if (typing) return;

    setInputError(null);
    const targetScenarioId = scenario.id;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setTyping(true);

    clearReplyTimer();
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      const reply = generateReply(targetScenarioId, trimmed);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', ...reply }]);
      setTyping(false);
    }, 460);
  };

  return (
    <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left column: context + scenario switcher */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
                Interactive agent preview
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                Test how a grounded AI agent responds.
              </h2>
              <p className="mt-4 text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                Switch between three production patterns we deploy for clients—each backed by strict citations, tool calling, and clean handoff rules instead of guesswork.
              </p>
            </div>

            <div className="space-y-2.5" role="tablist" aria-label="Chatbot demo scenarios">
              {SCENARIOS.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => switchScenario(item)}
                    className={`w-full text-left rounded-xl p-4 border transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#ECE8FF]/70 dark:bg-[#161932] border-[#5B3DF5] dark:border-[#7C5CFF] text-[#0E1020] dark:text-[#EDEEF5]'
                        : 'bg-transparent border-[#D4D6E4] dark:border-[#2F3038] text-[#4E5066] dark:text-[#ABAAB5] hover:border-[#7C5CFF]/60'
                    }`}
                  >
                    <p className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5066] dark:text-[#ABAAB5]">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: live chat window */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] glass-panel overflow-hidden flex flex-col h-[500px]">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[#D4D6E4]/80 dark:border-[#2F3038]/80 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                    {scenario.assistantName}
                  </p>
                  <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                    Simulated sandbox · Citation-enforced responses
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchScenario(scenario)}
                  aria-label="Reset conversation"
                  className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-1.5 rounded-lg border border-[#D4D6E4] dark:border-[#2F3038] text-xs text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed break-words ${
                        msg.role === 'user'
                          ? 'bg-[#5B3DF5] text-white'
                          : 'bg-[#EEF0F8] dark:bg-[#161932] text-[#0E1020] dark:text-[#EDEEF5] border border-[#D4D6E4]/60 dark:border-[#2F3038]'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {msg.citation && (
                        <p className="mt-2 pt-2 border-t border-[#D4D6E4]/60 dark:border-[#2F3038] font-mono text-[11px] text-[#4E5066] dark:text-[#ABAAB5]">
                          {msg.citation}
                        </p>
                      )}
                      {msg.cta && (
                        <Link
                          to={msg.cta.to}
                          className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#5B3DF5] dark:text-[#B6FF3B] hover:underline"
                        >
                          <span>{msg.cta.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-4 py-3 bg-[#EEF0F8] dark:bg-[#161932] border border-[#D4D6E4]/60 dark:border-[#2F3038] text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                      Retrieving sources...
                    </div>
                  </div>
                )}
              </div>

              {/* Quick prompts */}
              <div className="px-5 py-2.5 border-t border-[#D4D6E4]/50 dark:border-[#2F3038]/50 flex flex-wrap gap-2">
                {scenario.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="min-h-[44px] md:min-h-0 px-3 py-1.5 rounded-lg text-xs text-left text-[#0E1020] dark:text-[#EDEEF5] bg-[#EEF0F8] dark:bg-[#161932] hover:bg-[#ECE8FF] dark:hover:bg-[#7C5CFF]/25 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Input bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(draft);
                }}
                className="p-4 border-t border-[#D4D6E4]/80 dark:border-[#2F3038]/80 space-y-1.5"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      if (inputError) setInputError(null);
                    }}
                    maxLength={500}
                    placeholder="Ask about pricing, timelines, invoices, or payouts..."
                    aria-label="Send a message to the demo chatbot"
                    aria-invalid={Boolean(inputError)}
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#EEF0F8] dark:bg-[#07080F] border border-[#D4D6E4] dark:border-[#2F3038] text-sm text-[#0E1020] dark:text-[#EDEEF5] placeholder-[#4E5066] dark:placeholder-[#ABAAB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || typing}
                    aria-label="Send message"
                    className="inline-flex items-center justify-center w-11 h-11 md:w-10 md:h-10 rounded-xl bg-[#B6FF3B] text-[#121F00] hover:bg-[#95DA03] disabled:opacity-45 transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {(inputError || draft.length >= 420) && (
                  <p
                    role={inputError ? 'alert' : 'status'}
                    className={`text-xs ${
                      inputError
                        ? 'text-[#B42318] dark:text-[#FF7A70]'
                        : 'text-[#4E5066] dark:text-[#ABAAB5] font-mono tabular-nums text-right'
                    }`}
                  >
                    {inputError || `${draft.length} / 500`}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
