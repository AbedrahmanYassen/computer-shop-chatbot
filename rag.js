import { OllamaEmbeddings } from "@langchain/ollama";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import "cheerio";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import * as z from "zod";
import { tool } from "@langchain/core/tools";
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
chunkSize: 1000,   chunkOverlap: 200, // High overlap ensures names stay with their prices separators: ["\n## ", "\n### ", "\n\n", "\n", " "], });
  separators: ["\n## ", "\n### ", "\n\n", "\n", " "], });
const allSplits = await splitter.splitDocuments(docs);
console.log(`Split blog post into ${allSplits.length} sub-documents.`);


for (let i = 0; i < allSplits.length; i++) {
  allSplits[i].metadata.source = `KB.txt - chunk ${i + 1}`;
} 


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


async function retrieveOnly(query) {
  return retrieve.invoke({ query });
}




export const retriever =   retrieveOnly ;
