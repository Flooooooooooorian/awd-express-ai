import {Request, Response} from "express";
import {ChatPromptTemplate, MessagesPlaceholder} from "@langchain/core/prompts";
import {ChatOpenAI} from "@langchain/openai";
import {AgentExecutor, createOpenAIToolsAgent} from "langchain/agents";

const OPENAI_API_KEY = "";

let agentExecutor: AgentExecutor;

async function setupAgent() {
    const chatModel = new ChatOpenAI({
        model: "gpt-5-nano",
        temperature: 1,
        apiKey: OPENAI_API_KEY,
        disableStreaming: true
    });

    const chatPrompt = ChatPromptTemplate.fromMessages([
        ["system", "You are a helpful assistant."],
        ["human", "{input}"],
        new MessagesPlaceholder("agent_scratchpad"),
    ]);

    const agent = await createOpenAIToolsAgent({
        llm: chatModel,
        tools: [],
        prompt: chatPrompt
    });

    agentExecutor = new AgentExecutor({
        agent: agent,
        tools: [],
    });
}

setupAgent()

export const chat = async (request: Request, response: Response) => {
    const agentResponse = await agentExecutor.invoke({input: request.body.input});

    response.json({response: agentResponse.output})
}
