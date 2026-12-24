"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ChatbotLauncher } from "./chatbot-launcher";
import { ChatbotPanel } from "./chatbot-panel";
import {
  INITIAL_CHAT_MESSAGES,
  formatChatTimestamp,
  resolveChatbotResponse,
  type ChatMessageItem,
  type ChatQuickAction,
  type ChatbotTopicKey,
} from "./chatbot-engine";

export function FloatingChatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => [
    ...INITIAL_CHAT_MESSAGES,
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [attachmentNotice, setAttachmentNotice] = useState(false);

  const replyTimerRef = useRef<number | null>(null);

  const clearPendingReply = useCallback(() => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingReply();
    };
  }, [clearPendingReply]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendMessage = useCallback(
    (promptText: string, explicitTopic?: ChatbotTopicKey) => {
      const trimmed = promptText.trim();
      if (!trimmed || isTyping) return;

      clearPendingReply();
      setAttachmentNotice(false);

      const userMessage: ChatMessageItem = {
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: formatChatTimestamp(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsTyping(true);

      replyTimerRef.current = window.setTimeout(() => {
        const reply = resolveChatbotResponse(trimmed, explicitTopic);
        const assistantMessage: ChatMessageItem = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: reply.content,
          timestamp: formatChatTimestamp(),
          action: reply.action,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsTyping(false);
        replyTimerRef.current = null;
      }, 260);
    },
    [clearPendingReply, isTyping],
  );

  const handleQuickAction = useCallback(
    (action: ChatQuickAction) => {
      sendMessage(action.prompt, action.responseKey);
    },
    [sendMessage],
  );

  const handleClear = useCallback(() => {
    clearPendingReply();
    setIsTyping(false);
    setAttachmentNotice(false);
    setMessages([]);
  }, [clearPendingReply]);

  const handleNavigateAction = useCallback((href: string) => {
    setIsOpen(false);

    if (typeof window === "undefined") return;

    if (href.startsWith("/#")) {
      const targetId = href.slice(2);
      if (window.location.pathname === "/") {
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const top =
            targetEl.getBoundingClientRect().top + window.scrollY - 92;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          return;
        }
      }
      window.location.assign(href);
    }
  }, []);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <ChatbotPanel
            isExpanded={isExpanded}
            messages={messages}
            isTyping={isTyping}
            inputValue={inputValue}
            attachmentNotice={attachmentNotice}
            onInputChange={setInputValue}
            onSubmit={() => sendMessage(inputValue)}
            onQuickAction={handleQuickAction}
            onNavigateAction={handleNavigateAction}
            onToggleExpand={() => setIsExpanded((prev) => !prev)}
            onClear={handleClear}
            onClose={() => setIsOpen(false)}
            onToggleAttachmentNotice={() =>
              setAttachmentNotice((prev) => !prev)
            }
          />
        )}
      </AnimatePresence>

      <ChatbotLauncher
        isOpen={isOpen}
        onToggle={() => setIsOpen((prev) => !prev)}
      />
    </>
  );
}
