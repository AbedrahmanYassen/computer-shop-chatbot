# NovaTech Computers - Chatbot

A chatbot application for NovaTech Computers, a fictional computer shop that sells computers, accessories, and provides repair services.
<img width="1599" height="739" alt="Screenshot 2026-01-06 123107" src="https://github.com/user-attachments/assets/2d995a79-e195-40dd-bbf8-f88fd3f45c9b" />


## Overview

NovaTech Assistant is an AI-powered chatbot that helps customers find information about products in stock, check availability and prices, explain services, and answer frequently asked questions. The chatbot uses a Retrieval-Augmented Generation (RAG) system to provide accurate responses based on a predefined knowledge base.

## Features

- AI-powered customer support for a computer shop
- Product inquiry (desktops, laptops, smartphones, accessories)
- Stock availability checking
- Service information (repairs, warranties, policies)
- FAQ answering
- Knowledge base integration

## Technologies Used

- Node.js
- Express.js
- LangChain
- LangGraph
- OpenRouter API
- MongoDB
- Mongoose
- Multer
- Dotenv

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd computer-shop
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL_NAME=your_preferred_model
MONGO_URI=mongodb://localhost:27017/computer-shop
PORT=3000
```

4. Start the server:
```bash
node server.js
```

The application will be accessible at `http://localhost:3000`

## Project Structure

- `server.js` - Main Express server
- `ai.js` - AI model and graph implementation
- `rag.js` - RAG system for knowledge base retrieval
- `systemPrompt.js` - System prompt for the AI assistant
- `KB.txt` - Knowledge base with product and service information
- `helpers.js` - Utility functions
- `models/short_term_memory.js` - User session memory model
- `public/index.html` - Frontend interface

## Knowledge Base

The chatbot uses `KB.txt` as its knowledge source, containing information about:
- Working hours and contact information
- Products in stock (computers, laptops, smartphones, accessories)
- Services offered
- Repair and warranty policies
- Payment methods
- Return/exchange policies
- Frequently asked questions

## API Endpoints

- `POST /api/chat` - Send a message to the AI assistant

## How It Works

1. The system connects to MongoDB for session storage
2. When a user sends a message, it retrieves relevant information from the knowledge base using the RAG system
3. The AI model processes the user's query along with the retrieved context
4. The response is sent back to the client

## Author

Abdelrhman Yaseen
