# Bachelor-ChatbotAI
Here is my repository of my Bachelorarbeit about the topic: "Development of an AI Chatbot with Long-Term Memory for Sales Data Analysis"

Overview

This project is a full-stack web application that implements an AI chatbot capable of analyzing sales data.
The system integrates a local Large Language Model (LLM) and a long-term memory mechanism to improve response quality and personalization.

Technologies:
    Frontend: React + TypeScript + Vite
    Backend: Spring Boot (Java)
    Database: PostgreSQL
    AI Model: Ollama (Local LLM)
    Authentication: JWT (Spring Security)

Requirements:

    Before running the project, make sure you have installed:

    Java 17+
    Node.js (v18+ recommended)
    PostgreSQL
    Ollama (https://ollama.com)
    
How to Run the Project?
    1. Start the Backend
    ./gradlew bootRun
    2. Start the Frontend
    cd web_client
    npm install
    npm run dev
    3. Run the AI Model (Ollama)
    ollama run llama3.1
    
Default Accounts:
    Admin:
    username: admin
    password: admin123
    User:
    username: user
    password: user123
    
Features:
    Chat with AI chatbot
    Upload and analyze sales datasets (CSV/Excel) -> Sample dataset: Download here: https://excelx.com/practice-data/sales-retail/
    Long-term memory for personalized responses
    Role-based access control (Admin/User)
    
Notes
    The system uses a local LLM for data privacy.
    This project is developed as part of a Bachelor thesis.
