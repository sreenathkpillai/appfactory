"use client";

import * as React from "react";
import {
  ChatCircle,
  PaperPlaneRight,
  Smiley,
  Paperclip,
  Hash,
  MagnifyingGlass,
  Plus,
  Circle,
  CaretDown,
  GearSix,
  UsersThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface User {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "away";
}

interface Channel {
  id: string;
  name: string;
  unread: number;
}

interface DirectMessage {
  id: string;
  user: User;
  lastMessage: string;
  unread: number;
}

interface Message {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes staggerIn{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes typingDot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}
@keyframes slideInLeft{0%{opacity:0;transform:translateX(-16px)}100%{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const USERS: Record<string, User> = {
  u1: { id: "u1", name: "You", avatar: "YO", status: "online" },
  u2: { id: "u2", name: "Amara Chen", avatar: "AC", status: "online" },
  u3: { id: "u3", name: "David Okafor", avatar: "DO", status: "away" },
  u4: { id: "u4", name: "Priya Sharma", avatar: "PS", status: "offline" },
  u5: { id: "u5", name: "Kai Nakamura", avatar: "KN", status: "online" },
};

const CHANNELS: Channel[] = [
  { id: "c1", name: "general", unread: 3 },
  { id: "c2", name: "design-system", unread: 0 },
  { id: "c3", name: "deployments", unread: 1 },
  { id: "c4", name: "random", unread: 0 },
  { id: "c5", name: "code-reviews", unread: 7 },
];

const DMS: DirectMessage[] = [
  { id: "d1", user: USERS.u2, lastMessage: "Sounds good, let me check", unread: 2 },
  { id: "d2", user: USERS.u3, lastMessage: "PR looks great", unread: 0 },
  { id: "d3", user: USERS.u4, lastMessage: "Can we sync tomorrow?", unread: 1 },
  { id: "d4", user: USERS.u5, lastMessage: "Merged!", unread: 0 },
];

const MESSAGES: Message[] = [
  { id: "m1", userId: "u2", text: "Hey team, I just pushed the updated color tokens to the design-system branch. Can someone take a look?", timestamp: "9:14 AM" },
  { id: "m2", userId: "u5", text: "Nice, I'll review it after standup. Did you update the dark mode variants too?", timestamp: "9:17 AM" },
  { id: "m3", userId: "u2", text: "Yep, all dark mode tokens are covered. Also added the new tertiary scale we discussed.", timestamp: "9:18 AM" },
  { id: "m4", userId: "u3", text: "Just tested locally. The contrast ratios look solid. One thing: the tertiary-200 might be too close to secondary-100 in light mode.", timestamp: "9:24 AM" },
  { id: "m5", userId: "u2", text: "Good catch. I'll bump the saturation on tertiary-200. Give me 10 minutes.", timestamp: "9:25 AM" },
  { id: "m6", userId: "u1", text: "Love the direction. Let me know once the fix is up and I'll do a final pass before we merge.", timestamp: "9:31 AM" },
  { id: "m7", userId: "u5", text: "Also, should we update the Storybook stories to reflect the new tokens?", timestamp: "9:33 AM" },
];

/* ------------------------------------------------------------------ */
/*  Status dot                                                         */
/* ------------------------------------------------------------------ */

function StatusDot({ status }: { status: User["status"] }) {
  const colors: Record<User["status"], string> = {
    online: "bg-green-500",
    away: "bg-amber-400",
    offline: "bg-secondary-300 dark:bg-secondary-600",
  };
  return (
    <span
      className={cn("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-primary-50 dark:border-primary-900", colors[status])}
      aria-label={`Status: ${status}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Typing indicator                                                   */
/* ------------------------------------------------------------------ */

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-2 text-xs text-secondary-500 dark:text-secondary-400" role="status" aria-label="Someone is typing">
      <div className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-secondary-400 dark:bg-secondary-500"
            style={{ animation: `typingDot 1.2s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
      <span>Amara is typing...</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChatMessenger() {
  const [activeChannel, setActiveChannel] = React.useState("c1");
  const [messageText, setMessageText] = React.useState("");
  const [showChannels, setShowChannels] = React.useState(true);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const activeChannelData = CHANNELS.find((c) => c.id === activeChannel);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="flex h-[640px] w-full max-w-5xl overflow-hidden rounded-2xl border border-secondary-200/60 dark:border-secondary-800/60 bg-primary-50 dark:bg-primary-950 shadow-lg shadow-secondary-200/20 dark:shadow-primary-950/40">

        {/* ---- Sidebar ---- */}
        <aside
          className={cn(
            "flex w-64 shrink-0 flex-col border-r border-secondary-200/60 dark:border-secondary-800/60 bg-primary-100/60 dark:bg-primary-900/60 backdrop-blur-sm transition-all duration-300",
            !showChannels && "hidden md:flex"
          )}
          style={{ transitionTimingFunction: SPRING }}
        >
          {/* Sidebar header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-200/40 dark:border-secondary-800/40">
            <h2 className="text-sm font-semibold text-primary-900 dark:text-primary-100">Workspace</h2>
            <button
              className="rounded-lg p-1.5 text-secondary-500 hover:bg-secondary-200/60 dark:hover:bg-secondary-800/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-500"
              aria-label="Search channels"
            >
              <MagnifyingGlass size={16} weight="bold" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            {/* Channels section */}
            <div className="px-3 pb-1">
              <button className="flex w-full items-center gap-1 px-1 py-1 text-xs font-medium text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors">
                <CaretDown size={12} weight="bold" />
                <span>Channels</span>
              </button>
            </div>

            {CHANNELS.map((ch, idx) => (
              <button
                key={ch.id}
                onClick={() => setActiveChannel(ch.id)}
                className={cn(
                  "group flex w-full items-center gap-2 px-4 py-1.5 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tertiary-500",
                  activeChannel === ch.id
                    ? "bg-tertiary-100/80 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300 font-medium"
                    : "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200/50 dark:hover:bg-secondary-800/50"
                )}
                style={{ animation: `slideInLeft 0.3s ${SPRING} ${idx * 0.04}s both` }}
                aria-label={`Channel ${ch.name}${ch.unread > 0 ? `, ${ch.unread} unread` : ""}`}
              >
                <Hash size={16} weight={activeChannel === ch.id ? "bold" : "regular"} className="shrink-0" />
                <span className="truncate">{ch.name}</span>
                {ch.unread > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-tertiary-500 px-1.5 text-[10px] font-bold text-white">
                    {ch.unread}
                  </span>
                )}
              </button>
            ))}

            {/* DMs section */}
            <div className="mt-4 px-3 pb-1">
              <button className="flex w-full items-center gap-1 px-1 py-1 text-xs font-medium text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors">
                <CaretDown size={12} weight="bold" />
                <span>Direct Messages</span>
              </button>
            </div>

            {DMS.map((dm, idx) => (
              <button
                key={dm.id}
                className="group flex w-full items-center gap-2.5 px-4 py-1.5 text-sm text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200/50 dark:hover:bg-secondary-800/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tertiary-500"
                style={{ animation: `slideInLeft 0.3s ${SPRING} ${(CHANNELS.length + idx) * 0.04}s both` }}
                aria-label={`Message ${dm.user.name}${dm.unread > 0 ? `, ${dm.unread} unread` : ""}`}
              >
                <span className="relative shrink-0">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary-200 dark:bg-secondary-700 text-[10px] font-semibold text-secondary-700 dark:text-secondary-200">
                    {dm.user.avatar}
                  </span>
                  <StatusDot status={dm.user.status} />
                </span>
                <span className="truncate">{dm.user.name}</span>
                {dm.unread > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-tertiary-500 px-1.5 text-[10px] font-bold text-white">
                    {dm.unread}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* User footer */}
          <div className="flex items-center gap-2.5 border-t border-secondary-200/40 dark:border-secondary-800/40 px-4 py-3">
            <span className="relative">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tertiary-200 dark:bg-tertiary-800 text-xs font-semibold text-tertiary-700 dark:text-tertiary-200">
                YO
              </span>
              <StatusDot status="online" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-primary-900 dark:text-primary-100 truncate">You</p>
              <p className="text-[11px] text-secondary-500 dark:text-secondary-400">Online</p>
            </div>
            <button className="rounded-lg p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-200/60 dark:hover:bg-secondary-800/60 transition-colors" aria-label="Settings">
              <GearSix size={16} />
            </button>
          </div>
        </aside>

        {/* ---- Main chat ---- */}
        <main className="flex flex-1 flex-col min-w-0">
          {/* Channel header */}
          <header className="flex items-center gap-3 border-b border-secondary-200/60 dark:border-secondary-800/60 px-4 py-3 bg-white/50 dark:bg-primary-900/50 backdrop-blur-sm">
            <button
              className="md:hidden rounded-lg p-1.5 text-secondary-500 hover:bg-secondary-200/60 dark:hover:bg-secondary-800/60 transition-colors"
              onClick={() => setShowChannels(!showChannels)}
              aria-label="Toggle channels sidebar"
            >
              <ChatCircle size={18} weight="bold" />
            </button>
            <Hash size={18} weight="bold" className="text-secondary-500 dark:text-secondary-400 shrink-0" />
            <h1 className="text-sm font-semibold text-primary-900 dark:text-primary-100">
              {activeChannelData?.name ?? "general"}
            </h1>
            <span className="hidden sm:block text-xs text-secondary-400 dark:text-secondary-500 border-l border-secondary-200 dark:border-secondary-700 pl-3">
              Design system color tokens discussion
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button className="rounded-lg p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-200/60 dark:hover:bg-secondary-800/60 transition-colors" aria-label="Members">
                <UsersThree size={18} />
              </button>
              <button className="rounded-lg p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-200/60 dark:hover:bg-secondary-800/60 transition-colors" aria-label="Search messages">
                <MagnifyingGlass size={18} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1" role="log" aria-label="Message history">
            {MESSAGES.map((msg, idx) => {
              const user = USERS[msg.userId];
              const isMe = msg.userId === "u1";
              const showAvatar = idx === 0 || MESSAGES[idx - 1].userId !== msg.userId;

              return (
                <div
                  key={msg.id}
                  className={cn(
                    "group flex items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary-100/60 dark:hover:bg-secondary-800/30 transition-colors duration-200",
                    !showAvatar && "pl-[52px]"
                  )}
                  style={{ animation: `fadeInUp 0.35s ${SPRING} ${idx * 0.05}s both` }}
                >
                  {showAvatar && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-200 dark:bg-secondary-700 text-xs font-semibold text-secondary-700 dark:text-secondary-200 mt-0.5">
                      {user?.avatar ?? "??"}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    {showAvatar && (
                      <div className="flex items-baseline gap-2">
                        <span className={cn(
                          "text-sm font-semibold",
                          isMe ? "text-tertiary-600 dark:text-tertiary-400" : "text-primary-900 dark:text-primary-100"
                        )}>
                          {user?.name ?? "Unknown"}
                        </span>
                        <span className="text-[11px] text-secondary-400 dark:text-secondary-500">{msg.timestamp}</span>
                      </div>
                    )}
                    <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed">{msg.text}</p>
                  </div>
                </div>
              );
            })}

            <TypingIndicator />
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-secondary-200/60 dark:border-secondary-800/60 px-4 py-3 bg-white/30 dark:bg-primary-900/30 backdrop-blur-sm">
            <div className="flex items-end gap-2 rounded-xl border border-secondary-200/80 dark:border-secondary-700/80 bg-white/70 dark:bg-primary-900/50 px-3 py-2 backdrop-blur-sm focus-within:border-tertiary-400 dark:focus-within:border-tertiary-600 focus-within:ring-1 focus-within:ring-tertiary-400/30 transition-all duration-200">
              <button
                className="shrink-0 rounded-lg p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors active:scale-[0.98]"
                aria-label="Attach file"
              >
                <Paperclip size={18} />
              </button>
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={`Message #${activeChannelData?.name ?? "general"}`}
                className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 outline-none"
                aria-label="Type a message"
              />
              <button
                className="shrink-0 rounded-lg p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors active:scale-[0.98]"
                aria-label="Add reaction"
              >
                <Smiley size={18} />
              </button>
              <button
                className={cn(
                  "shrink-0 rounded-lg p-1.5 transition-all duration-200 active:scale-[0.98]",
                  messageText.trim()
                    ? "bg-tertiary-500 text-white hover:bg-tertiary-600 shadow-sm shadow-tertiary-500/20"
                    : "text-secondary-300 dark:text-secondary-600 cursor-not-allowed"
                )}
                disabled={!messageText.trim()}
                aria-label="Send message"
              >
                <PaperPlaneRight size={18} weight={messageText.trim() ? "fill" : "regular"} />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-secondary-400 dark:text-secondary-500 px-1">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
