import {Request, Response} from "express";
import {ChatPromptTemplate} from "@langchain/core/prompts";
import {ChatOpenAI} from "@langchain/openai";

const OPENAI_API_KEY = "";

const chatModel = new ChatOpenAI({
    model: "gpt-5-nano",
    temperature: 1,
    apiKey: OPENAI_API_KEY,
    disableStreaming: true
});

const chatPrompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assistant."],
    ["human", "{input}"],
]);

const chain = chatPrompt.pipe(chatModel);

export const chat = async (request: Request, response: Response) => {
    const chainResponse = await chain.invoke({input: request.body.input});

    response.json({response: chainResponse.content})
}
