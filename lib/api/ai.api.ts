
import { apiClient } from "./api-client";

export interface AIChatMessage {
    role: "user" | "assistant";
    content: string;
}

export interface AIChatResponse {
    success: boolean;
    message: string;
    data: {
        reply: string;
    };
}

export const chatWithAI = async (
    message: string,
    history: AIChatMessage[] = [],
): Promise<AIChatResponse> => {
    return apiClient<AIChatResponse>("/api/ai/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            message,
            history,
        }),
    });
};
