import {Request, Response} from "express";
import {ChatPromptTemplate, MessagesPlaceholder} from "@langchain/core/prompts";
import {ChatOpenAI} from "@langchain/openai";
import {AgentExecutor, createOpenAIToolsAgent} from "langchain/agents";
import {tool} from "@langchain/core/tools";
import {z} from "zod/v4";
import {BufferMemory} from "langchain/memory";
import {HumanMessage, SystemMessage} from "@langchain/core/messages";

const OPENAI_API_KEY = "";

let agentExecutor: AgentExecutor;

async function setupAgent() {
    const chatModel = new ChatOpenAI({
        model: "gpt-5-nano",
        temperature: 1,
        apiKey: OPENAI_API_KEY,
        disableStreaming: true
    });

    const memory = new BufferMemory({
        memoryKey: "chat_history",
        inputKey: "input",
        outputKey: "output"
    });

    const chatPrompt = ChatPromptTemplate.fromMessages([
        new SystemMessage("You are a helpful assistant and a SQL expert. Your task is to answer user questions based on the available data. " +
            "RULES: " +
            "1. You MUST use the 'query_sql_database' tool for all data-related questions." +
            "2. Always write out the SQL query in your thought process before calling the tool." +
            "3. Only use read-only SELECT statements." +
            "" +
            "DATABASE SCHEMA:" +
            "--" +
            "-- Table: 'products'" +
            "-- Columns: 'product_id' (INT), 'product_name' (TEXT), 'stock' (INT), 'price' (REAL)" +
            "--" +
            "-- Table: 'customers'" +
            "-- Columns: 'customer_id' (INT), 'first_name' (TEXT), 'city' (TEXT)" +
            "--" +
            "`"),
        new HumanMessage("{input}"),
        new MessagesPlaceholder("agent_scratchpad"),
    ]);

    const dbQueryTool = tool(
        async ({query}) => {
            return await executeReadOnlyQuery(query);
        },
        {
            name: "query_sql_database",
            description: `Use this tool to retrieve information about products, users, or orders. 
            The input MUST be a single, valid SQL SELECT query. 
            Example input: SELECT COUNT(*) FROM products WHERE stock < 10;`,
            schema: z.object({
                query: z.string().describe("A valid SQL SELECT query to run against the database."),
            }),
        }
    );

    async function executeReadOnlyQuery(sqlQuery: string) {
        if (!sqlQuery.toLowerCase().trim().startsWith('select')) {
            return "Error: Only read-only SELECT queries are permitted.";
        }
        try {
            // e.g., const client = new Client(dbConfig); await client.connect();
            // const result = await client.query(sqlQuery);
            // return JSON.stringify(result.rows);

            return "Query successful. Result: [{ product_name: 'Acer', price: 1200.00 }, { product_name: 'MacBook', price: 2100.00 }]";
        } catch (error) {
            return `Database Error: ${(error as Error).message}`;
        }
    }

    const agent = await createOpenAIToolsAgent({
        llm: chatModel,
        tools: [dbQueryTool],
        prompt: chatPrompt
    });

    agentExecutor = new AgentExecutor({
        agent: agent,
        memory: memory,
        tools: [dbQueryTool],
    });
}

setupAgent()

export const chat = async (request: Request, response: Response) => {
    const agentResponse = await agentExecutor.invoke({input: request.body.input});

    response.json({response: agentResponse.output})
}
