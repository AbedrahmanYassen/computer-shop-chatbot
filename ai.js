import { ChatOpenAI } from "@langchain/openai";
import { StateGraph, MessagesZodMeta, START } from "@langchain/langgraph";
import { registry } from "@langchain/langgraph/zod";
import * as z from "zod";
import dotenv from "dotenv";
import { MemorySaver } from "@langchain/langgraph";
import { response } from "express";
import {systemPrompt} from "./systemPrompt.js";
import {trimMessages} from "langchain";
import {retriever} from "./rag.js";



dotenv.config();


const MessagesZodState = z.object({
  messages: z
    .array(z.custom())
    .register(registry, MessagesZodMeta),
});
const checkpointer = new MemorySaver();
const stateModifier = async (state) => {
    return {
        messages: await trimMessages(state.messages, {
        strategy: "last",
        maxTokens: 384,
        startOn: "human",
        endOn: ["human", "tool"],
        tokenCounter: (msgs) => msgs.length,
        }),
    };
};
const model = new ChatOpenAI({
    modelName: process.env.OPENROUTER_MODEL_NAME,
    apiKey: process.env.OPENROUTER_API_KEY,
    configuration: {
        baseURL: "https://openrouter.ai/api/v1",
    },
    preModelCallHooks:stateModifier, 
});


const builder = new StateGraph(MessagesZodState)
  .addNode("call_model", async (state) => {
    const response = await model.invoke(state.messages);
    return { messages: [response] };
  })
  .addEdge(START, "call_model");

  const graph = builder.compile({ checkpointer });

const config = {
  configurable: {
    thread_id: "1"
  }
};


async function runModel(userInput) {
  let response = "";
  const ragResponse = await retriever(userInput);
  console.log("RAG Response: ", ragResponse);
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userInput + ragResponse},
  ];
  for await (const chunk of await graph.stream(
    { messages },
    { ...config, streamMode: "values" }
  )) {
    console.log("chunk:", chunk.messages.at(-1));
    console.log(chunk.messages.at(-1)?.content);
    response =  chunk.messages.at(-1)?.content;
  }


return response; 
}

export const run = runModel;