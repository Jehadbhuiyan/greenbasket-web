
"use client";

import { useRef, useEffect, useState } from "react";
import {
    ArrowUp,
    Bot,
    Check,
    Leaf,
    Loader2,
    Plus,
    Sparkles,
    User,
    WandSparkles,
} from "lucide-react";
import { toast } from "sonner";

import {
    chatWithAI,
    type AIChatMessage,
} from "@/lib/api/ai.api";

type Message = AIChatMessage & {
    id: number;
};

const suggestions = [
    {
        icon: "🥗",
        title: "Healthy eating",
        description: "Suggest a healthy grocery list",
        prompt: "Suggest a healthy grocery list for a balanced diet.",
    },
    {
        icon: "🍎",
        title: "Fresh products",
        description: "How to choose fresh fruits?",
        prompt: "How can I choose fresh and high-quality fruits?",
    },
    {
        icon: "🍲",
        title: "Recipe ideas",
        description: "What can I cook today?",
        prompt: "Suggest an easy and healthy recipe using common grocery items.",
    },
    {
        icon: "🛒",
        title: "Shopping tips",
        description: "Help me plan my shopping",
        prompt: "Help me create a budget-friendly weekly grocery shopping list.",
    },
];

const initialMessages: Message[] = [
    {
        id: 1,
        role: "assistant",
        content:
            "Hello! 👋 Welcome to GreenBasket AI.\n\nI'm your personal grocery assistant. I can help you discover fresh products, plan healthy meals, create shopping lists, and answer grocery-related questions.\n\nHow can I help you today?",
    },
];

export default function AssistantPage() {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isLoading]);

    const sendMessage = async (text?: string) => {
        const messageText = (text ?? input).trim();

        if (!messageText || isLoading) return;

        const userMessage: Message = {
            id: Date.now(),
            role: "user",
            content: messageText,
        };

        // Keep only actual conversation history.
        // The initial welcome message is excluded.
        const history: AIChatMessage[] = messages
            .filter((message) => message.id !== 1)
            .map(({ role, content }) => ({
                role,
                content,
            }));

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await chatWithAI(
                messageText,
                history,
            );

            const assistantMessage: Message = {
                id: Date.now() + 1,
                role: "assistant",
                content: response.data.reply,
            };

            setMessages((prev) => [
                ...prev,
                assistantMessage,
            ]);
        } catch (error) {
            console.error("AI Chat Error:", error);

            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.";

            toast.error(errorMessage, {
                description:
                    "Please check your connection and try again.",
            });
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    const handleSubmit = (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();
        sendMessage();
    };

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLTextAreaElement>,
    ) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleCopy = async (message: Message) => {
        try {
            await navigator.clipboard.writeText(
                message.content,
            );

            setCopiedId(message.id);
            toast.success("Message copied!");

            setTimeout(() => {
                setCopiedId((current) =>
                    current === message.id ? null : current,
                );
            }, 1500);
        } catch {
            toast.error("Could not copy message.");
        }
    };

    const clearChat = () => {
        if (isLoading) return;

        setMessages(initialMessages);
        setInput("");

        toast.success("Conversation cleared.");
        inputRef.current?.focus();
    };

    return (
        <div className="flex h-[calc(100dvh-110px)] min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">

            {/* Header */}
            <header className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                        <Bot size={24} />

                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-green-500" />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-base font-bold text-foreground sm:text-lg">
                            GreenBasket AI
                        </h1>

                        <div className="mt-0.5 flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />

                            <p className="text-xs text-muted-foreground">
                                Your personal grocery assistant
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={clearChat}
                    disabled={isLoading}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:border-green-200 hover:bg-green-50 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:border-green-500/30 dark:hover:bg-green-500/10 dark:hover:text-green-400 sm:text-sm"
                >
                    <Plus size={15} />

                    <span className="hidden sm:inline">
                        New Chat
                    </span>

                    <span className="sm:hidden">
                        New
                    </span>
                </button>
            </header>

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto bg-[#fafcf9] dark:bg-background">
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6 sm:py-8">

                    {/* Welcome Section */}
                    {messages.length === 1 && (
                        <div className="my-auto flex flex-col items-center justify-center py-8 text-center">
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-green-100 text-green-700 shadow-sm dark:bg-green-500/15 dark:text-green-400">
                                <WandSparkles size={32} />
                            </div>

                            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                <Sparkles size={13} />
                                Smart Grocery Assistant
                            </div>

                            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                What can I help you

                                <span className="block text-green-600 dark:text-green-400">
                                    with today?
                                </span>
                            </h2>

                            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                                Ask me about fresh groceries, healthy recipes,
                                nutrition, meal planning, or smart shopping.
                            </p>

                            {/* Suggestions */}
                            <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                                {suggestions.map((item) => (
                                    <button
                                        key={item.title}
                                        type="button"
                                        onClick={() =>
                                            sendMessage(item.prompt)
                                        }
                                        disabled={isLoading}
                                        className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-green-300 hover:bg-green-50/50 disabled:opacity-50 dark:hover:border-green-500/30 dark:hover:bg-green-500/5"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-xl transition group-hover:bg-green-100 dark:group-hover:bg-green-500/15">
                                            {item.icon}
                                        </span>

                                        <span className="min-w-0">
                                            <span className="block text-sm font-bold text-foreground">
                                                {item.title}
                                            </span>

                                            <span className="mt-1 block text-xs text-muted-foreground">
                                                {item.description}
                                            </span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Messages */}
                    {messages.map((message) => {
                        const isAssistant =
                            message.role === "assistant";

                        return (
                            <div
                                key={message.id}
                                className={`mb-6 flex gap-3 ${isAssistant
                                    ? "items-start"
                                    : "flex-row-reverse items-start"
                                    }`}
                            >
                                <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isAssistant
                                        ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                        : "bg-gray-200 text-gray-700 dark:bg-muted dark:text-foreground"
                                        }`}
                                >
                                    {isAssistant ? (
                                        <Bot size={19} />
                                    ) : (
                                        <User size={19} />
                                    )}
                                </div>

                                <div
                                    className={`min-w-0 max-w-[85%] sm:max-w-[80%] ${isAssistant ? "" : "text-right"
                                        }`}
                                >
                                    <div className="mb-1.5 flex items-center gap-2">
                                        <span className="text-xs font-bold text-foreground">
                                            {isAssistant
                                                ? "GreenBasket AI"
                                                : "You"}
                                        </span>
                                    </div>

                                    <div
                                        className={`rounded-2xl px-4 py-3 text-sm leading-7 ${isAssistant
                                            ? "rounded-tl-sm border border-border bg-card text-foreground shadow-sm"
                                            : "rounded-tr-sm bg-green-600 text-white"
                                            }`}
                                    >
                                        <p className="whitespace-pre-wrap break-words">
                                            {message.content}
                                        </p>
                                    </div>

                                    {isAssistant && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopy(message)
                                            }
                                            className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground transition hover:text-green-600 dark:hover:text-green-400"
                                        >
                                            {copiedId === message.id ? (
                                                <>
                                                    <Check size={13} />
                                                    Copied
                                                </>
                                            ) : (
                                                "Copy message"
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {/* Loading */}
                    {isLoading && (
                        <div className="mb-6 flex items-start gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400">
                                <Bot size={19} />
                            </div>

                            <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 shadow-sm">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2
                                        size={16}
                                        className="animate-spin text-green-600 dark:text-green-400"
                                    />
                                    Thinking...
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={bottomRef} />
                </div>
            </main>

            {/* Input Area */}
            <footer className="border-t border-border bg-card px-3 py-4 sm:px-6">
                <div className="mx-auto max-w-3xl">
                    <form
                        onSubmit={handleSubmit}
                        className="flex items-end gap-2 rounded-2xl border border-border bg-muted/50 p-2 transition focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-500/10"
                    >
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(e) =>
                                setInput(e.target.value)
                            }
                            onKeyDown={handleKeyDown}
                            placeholder="Ask anything about groceries..."
                            rows={1}
                            disabled={isLoading}
                            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300 dark:disabled:bg-muted"
                            aria-label="Send message"
                        >
                            {isLoading ? (
                                <Loader2
                                    size={19}
                                    className="animate-spin"
                                />
                            ) : (
                                <ArrowUp size={21} />
                            )}
                        </button>
                    </form>

                    <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted-foreground sm:text-xs">
                        <Leaf
                            size={12}
                            className="text-green-600 dark:text-green-400"
                        />

                        GreenBasket AI can make mistakes. Verify important
                        information.
                    </div>
                </div>
            </footer>
        </div>
    );
}
