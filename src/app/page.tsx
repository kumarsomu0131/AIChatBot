"use client"

import React, { useState } from "react";

type Msg = { sender: "user" | "assistant"; text: string };

const Home: React.FC = () => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState<string>("");

  const handleSend = async () => {
    const trimmed = input.trim();
    if (trimmed === "") return;

    // add user's message immediately
    setMessages((m) => [...m, { sender: "user", text: trimmed }]);
    setInput("");

    try {
      const res = await fetch("/api/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "Request failed");
        throw new Error(errText);
      }

      const data = await res.json();
      const assistantText = data?.response ?? "No response";

      setMessages((m) => [...m, { sender: "assistant", text: assistantText }]);
    } catch (err) {
      console.error("API error:", err);
      setMessages((m) => [...m, { sender: "assistant", text: "Error: failed to get response" }]);
    }
  };

  return (
    <main className="flex flex-col min-h-screen bg-black text-gray-100">
      {/* Conversation */}
      <section className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-5 py-3 rounded-2xl max-w-[80%] leading-relaxed shadow-sm ${
                  msg.sender === "user"
                    ? "bg-gray-800 text-gray-100"
                    : "bg-gray-900 text-gray-300 border border-gray-700"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Input */}
      <section className="border-t border-gray-800 bg-black p-6">
        <div className="max-w-3xl mx-auto w-full flex flex-col sm:flex-row items-center gap-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SomuAI..."
            className="flex-1 w-full h-24 sm:h-16 p-4 rounded-xl border border-gray-700 bg-gray-900 text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-gray-600"
          />
          <button
            type="button"
            onClick={handleSend}
            className="w-full sm:w-auto px-6 py-3 rounded-xl font-medium text-white bg-gray-800 hover:bg-gray-700 transition shadow-lg"
          >
            Ask the AI →
          </button>
        </div>
      </section>
    </main>
  );
};

export default Home;