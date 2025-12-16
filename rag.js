import { OllamaEmbeddings } from "@langchain/ollama";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import "cheerio";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import * as z from "zod";
import { tool } from "@langchain/core/tools";
import {run} from "./ai.js";
import { ChatOpenAI } from "@langchain/openai";
import fs from "fs";


const embeddings = new OllamaEmbeddings({
  model: "embeddinggemma:latest", // Default value
  baseUrl: "127.0.0.1:11434", // Default value
});



const vectorstore = new MemoryVectorStore(embeddings) ; 



//---Getting documents ---// 
const fileContent = fs.readFileSync("KB.txt", "utf-8");
const docs = [{ pageContent: fileContent, metadata: { source: "KB.txt" } }];
//-- start of splitting documents --//


const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});
const allSplits = await splitter.splitDocuments(docs);
console.log(`Split blog post into ${allSplits.length} sub-documents.`);



//-- storing elemtns --//
await vectorstore.addDocuments(allSplits);



// -- retrieval --//

const retrieveSchema = z.object({ query: z.string() });

const retrieve = tool(
  async ({ query }) => {
    const retrievedDocs = await vectorstore.similaritySearch(query, 2);
    const serialized = retrievedDocs
      .map(
        (doc) => `Source: ${doc.metadata.source}\nContent: ${doc.pageContent}`
      )
      .join("\n");
    return [serialized, retrievedDocs];
  },
  {
    name: "retrieve",
    description: "Retrieve information related to a query.",
    schema: retrieveSchema,
    responseFormat: "content_and_artifact",
  }
);



export const tools = [retrieve];






// // let agentInputs = { messages: [{ role: "user", content: inputMessage }] };

// // const stream = await agent.stream(agentInputs, {
// //   streamMode: "values",
// // });
// const model = new ChatOpenAI({
//     modelName: process.env.OPENROUTER_MODEL_NAME,
//     apiKey: process.env.OPENROUTER_API_KEY,
//     configuration: {
//         baseURL: "https://openrouter.ai/api/v1",
//     },
//     tools: tools,systemPrompt , 

// });

//     const response = await model.invoke([{ role: "user", content: inputMessage }]);
//     console.log(response.content);

// // for await (const step of stream) {
// //   const lastMessage = step.messages[step.messages.length - 1];
// //   console.log(`[${lastMessage.role}]: ${lastMessage.content}`);
// //   console.log("-----\n");
// // }


