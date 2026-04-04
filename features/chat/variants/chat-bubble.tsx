"use client";

import * as React from "react";
import {
  ChatCircleDots,
  PaperPlaneRight,
  X,
  Minus,
  Circle,
  Smiley,
  Paperclip,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BubbleMessage {
  id: string;
  sender: "agent" | "user";
  text: string;
  timestamp: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes bubbleIn{0%{opacity:0;transform:scale(0.85) translateY(16px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes typingDot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}
@keyframes fabPulse{0%,100%{box-shadow:0 4px 24px rgba(var(--color-tertiary-500-rgb,99,102,241),0.25)}50%{box-shadow:0 4px 32px rgba(var(--color-tertiary-500-rgb,99,102,241),0.4)}}
@keyframes slideUp{0%{opacity:0;transform:translateY(24px) scale(0.95)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes slideDown{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(24px) scale(0.95)}}
@keyframes chipIn{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const AGENT = { name: "Maya", avatar: "MA", role: "Support Agent" };

const INITIAL_MESSAGES: BubbleMessage[] = [
  { id: "b1", sender: "agent", text: "Hi there! I'm Maya, your support assistant. How can I help you today?", timestamp: "2:30 PM" },
  { id: "b2", sender: "user", text: "I'm having trouble connecting my account to the new integration.", timestamp: "2:31 PM" },
  { id: "b3", sender: "agent", text: "I'd be happy to help with that! Which integration are you trying to connect? We support several options.", timestamp: "2:31 PM" },
  { id: "b4", sender: "user", text: "The Slack integration. It keeps timing out during the OAuth step.", timestamp: "2:32 PM" },
  { id: "b5", sender: "agent", text: "That's a known issue we're addressing. In the meantime, try clearing your browser cache and attempting the connection in an incognito window. That resolves it for most users.", timestamp: "2:33 PM" },
];

const QUICK_REPLIES = [
  "That worked, thanks!",
  "Still having issues",
  "Can I talk to a human?",
];

/* ------------------------------------------------------------------ */
/*  Typing indicator                                                   */
/* ------------------------------------------------------------------ */

function AgentTyping() {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2"
      role="status"
      aria-label="Agent is typing"
      style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 text-[10px] font-semibold text-tertiary-700 dark:text-tertiary-300">
        {AGENT.avatar}
      </span>
      <div className="rounded-2xl rounded-bl-md bg-secondary-100 dark:bg-secondary-800/60 px-3 py-2">
        <div className="flex gap-1 items-center">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-secondary-400 dark:bg-secondary-500"
              style={{ animation: `typingDot 1.2s ease-in-out ${i * 0.15}s infinite` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChatBubble() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [messageText, setMessageText] = React.useState("");
  const [messages, setMessages] = React.useState(INITIAL_MESSAGES);
  const [showTyping, setShowTyping] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(1);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setUnreadCount(0);
    }
  }, [isOpen, messages.length]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 250);
  };

  const handleOpen = () => {
    setIsOpen(true);
    setUnreadCount(0);
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const newMsg: BubbleMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setMessageText("");
    setShowTyping(true);

    setTimeout(() => {
      setShowTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: "agent",
          text: "Thanks for letting me know! Let me look into that for you. I'll have an update shortly.",
          timestamp: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        },
      ]);
    }, 2500);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="relative flex h-[700px] w-full max-w-md items-end justify-end p-4" role="complementary" aria-label="Chat widget">

        {/* ---- Chat Panel ---- */}
        {isOpen && (
          <div
            className="absolute bottom-20 right-4 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-secondary-200/60 dark:border-secondary-800/60 bg-white/80 dark:bg-primary-950/90 backdrop-blur-xl shadow-xl shadow-secondary-300/20 dark:shadow-primary-950/50 overflow-hidden"
            style={{
              height: "520px",
              animation: `${isClosing ? "slideDown" : "slideUp"} 0.35s ${SPRING} both`,
            }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-tertiary-500 dark:bg-tertiary-700 px-4 py-3">
              <span className="relative">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-white">
                  {AGENT.avatar}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-400 border-2 border-tertiary-500 dark:border-tertiary-700" aria-label="Online" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{AGENT.name}</p>
                <p className="text-xs text-white/70">{AGENT.role} &middot; Online</p>
              </div>
              <button
                onClick={() => handleClose()}
                className="rounded-lg p-1.5 text-white/70 hover:text-white hover:bg-white/10 transition-colors active:scale-[0.98]"
                aria-label="Minimize chat"
              >
                <Minus size={16} weight="bold" />
              </button>
              <button
                onClick={() => handleClose()}
                className="rounded-lg p-1.5 text-white/70 hover:text-white hover:bg-white/10 transition-colors active:scale-[0.98]"
                aria-label="Close chat"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2" role="log" aria-label="Chat messages">
              {messages.map((msg, idx) => {
                const isAgent = msg.sender === "agent";
                return (
                  <div
                    key={msg.id}
                    className={cn("flex gap-2", isAgent ? "justify-start" : "justify-end")}
                    style={{ animation: `fadeInUp 0.3s ${SPRING} ${idx * 0.04}s both` }}
                  >
                    {isAgent && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tertiary-100 dark:bg-tertiary-900/40 text-[10px] font-semibold text-tertiary-700 dark:text-tertiary-300 mt-auto">
                        {AGENT.avatar}
                      </span>
                    )}
                    <div className="flex flex-col max-w-[75%]">
                      <div
                        className={cn(
                          "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                          isAgent
                            ? "rounded-bl-md bg-secondary-100 dark:bg-secondary-800/60 text-secondary-800 dark:text-secondary-200"
                            : "rounded-br-md bg-tertiary-500 dark:bg-tertiary-600 text-white"
                        )}
                      >
                        {msg.text}
                      </div>
                      <span className={cn(
                        "mt-1 text-[10px] text-secondary-400 dark:text-secondary-500",
                        !isAgent && "text-right"
                      )}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}

              {showTyping && <AgentTyping />}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick replies */}
            <div className="flex gap-2 overflow-x-auto px-3 py-2 border-t border-secondary-100 dark:border-secondary-800/40">
              {QUICK_REPLIES.map((reply, idx) => (
                <button
                  key={reply}
                  onClick={() => sendMessage(reply)}
                  className="shrink-0 rounded-full border border-tertiary-200 dark:border-tertiary-800 bg-tertiary-50 dark:bg-tertiary-950/50 px-3 py-1.5 text-xs font-medium text-tertiary-600 dark:text-tertiary-400 hover:bg-tertiary-100 dark:hover:bg-tertiary-900/50 hover:border-tertiary-300 dark:hover:border-tertiary-700 transition-all duration-200 active:scale-[0.98]"
                  style={{ animation: `chipIn 0.25s ${SPRING} ${idx * 0.06}s both` }}
                  aria-label={`Quick reply: ${reply}`}
                >
                  {reply}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 py-3 bg-primary-50/50 dark:bg-primary-900/30 border-t border-secondary-200/40 dark:border-secondary-800/40">
              <div className="flex items-end gap-2 rounded-xl border border-secondary-200/80 dark:border-secondary-700/60 bg-white/80 dark:bg-primary-900/60 px-3 py-2 backdrop-blur-sm focus-within:border-tertiary-400 dark:focus-within:border-tertiary-600 focus-within:ring-1 focus-within:ring-tertiary-400/30 transition-all duration-200">
                <button
                  className="shrink-0 rounded-lg p-1 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors active:scale-[0.98]"
                  aria-label="Attach file"
                >
                  <Paperclip size={16} />
                </button>
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(messageText);
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 outline-none"
                  aria-label="Type a message"
                />
                <button
                  className="shrink-0 rounded-lg p-1 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors active:scale-[0.98]"
                  aria-label="Add emoji"
                >
                  <Smiley size={16} />
                </button>
                <button
                  onClick={() => sendMessage(messageText)}
                  disabled={!messageText.trim()}
                  className={cn(
                    "shrink-0 rounded-lg p-1 transition-all duration-200 active:scale-[0.98]",
                    messageText.trim()
                      ? "text-tertiary-500 hover:text-tertiary-600 dark:text-tertiary-400 dark:hover:text-tertiary-300"
                      : "text-secondary-300 dark:text-secondary-600 cursor-not-allowed"
                  )}
                  aria-label="Send message"
                >
                  <PaperPlaneRight size={16} weight={messageText.trim() ? "fill" : "regular"} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---- FAB ---- */}
        <button
          onClick={() => (isOpen ? handleClose() : handleOpen())}
          className={cn(
            "relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-tertiary-500",
            isOpen
              ? "bg-secondary-200 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-300 rotate-0 shadow-secondary-300/30 dark:shadow-primary-950/40"
              : "bg-tertiary-500 text-white shadow-tertiary-500/30 hover:bg-tertiary-600 dark:bg-tertiary-600 dark:hover:bg-tertiary-500"
          )}
          style={{ transitionTimingFunction: SPRING }}
          aria-label={isOpen ? "Close chat" : "Open chat"}
        >
          {isOpen ? <X size={22} weight="bold" /> : <ChatCircleDots size={24} weight="fill" />}

          {/* Unread badge */}
          {!isOpen && unreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm"
              style={{ animation: `bubbleIn 0.4s ${SPRING} both` }}
              aria-label={`${unreadCount} unread`}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </>
  );
}
