# Bachelor-ChatbotAI
Here is my project of my Bachelorarbeit about the topic: "Development of an AI Chatbot with Long-Term Memory for Sales Data Analysis"

## Overview

    This project is a full-stack web application that implements an AI chatbot capable of analyzing sales data.
    The system integrates a local Large Language Model (LLM) and a long-term memory mechanism to improve response quality and personalization.

    This system was developed and tested in Ubuntu 24.04.4
    The System can also be run on Windows with following setup steps.

## Architecture

```text
Frontend (React)
        │
        ▼
Backend (Spring Boot + Spring AI)
        │
        ├── PostgreSQL
        │
        └── Ollama
             ├── llama3.1
             └── nomic-embed-text
```

## Technologies:

   + Frontend: React 18, TypeScript, Vite, ReactQuery, Axios, Ant Design, React Router 
   + Backend: Spring Boot 3, Java 21, Spring Security, JWT, Spring AI, Gradle
   + Database: PostgresSQL run with Docker
   + AI Model: Ollama (Local LLM)
   + Authentication: JWT (Spring Security)

## Requirements:

   + Before running the project, make sure you have installed:

       - Docker Desktop to run Database
       - PGAdmin 4 (optional, recommended for Database management)
       - Java 21
       - Node.js (v20+ recommended)
       - Ollama (https://ollama.com)
    
## Running the Project

    1. Start the Database
       + Open Docker desktop
       + Open Terminal in Docker desktop
       + cd to the root of the project
       + run: docker compose up -d
    2. Open Database
       + Open PgAdmin 4
       + Choose "Add new server"
       + In tab General:
           - Name: chatbot-postgres
       + In tab Connection
           - Host name/ address: localhost
           - Port: 5432
           - Username: chatbotuser
           - Password: chatbotpass
       + Then Save
    3. Run the AI Model (Ollama)
       + Click the link: (https://ollama.com/download) to download the installer for Windows
       + After installing the app, open Windows PowerShell and run: 
            ollama pull nomic-embed-text
            ollama pull llama3.1
            ollama run llama3.1    
    4. Start the Backend (recommended IntelliJ)
       + Implementation with IntelliJ:
           - Open Project in IntelliJ, choose Open as Gradle Project, then choose JDK 21.
           - Find file: ai-chatbot-system\src\main\java\com.Bachelor.ChatbotAI.ai_chatbot_system\AiChatbotSystemApplication and run
           - If the application cannot start because of missing environment variables: Click on tab AiChatbotSystemApplication next to the "Run" button and choose Edit Configurations, in Environment variable choose Browse for .env files and scripts, choose ".env" on the root of the project
           - Then Run file AiChatbotSystemApplication.java

       + Implementation with Eclipse:
           - Make sure the newest version being used
           - Import Project as Gradle->Existing Gradle Project, choose the root directory of project and finish
           - Download lombok.jar from https://projectlombok.org/download 
           - Open Window PowerShell "cd" to the folder has lombok.jar
           - Run java -jar lombok.jar
           - Choose Specify location, choose eclipse.exe, then Install/Update
           - Add jdk 21 with Java Build Path
           - Refresh Gradle Project: Right click Project -> Gradle -> Refresh Gradle Project
           - Right click in AiChatbotSystemApplication.java -> Run -> Run Configurations
           - Choose tab Environment 
           - Add variables: 
                JWT_SECRET:my-very-super-long-random-secret-key-1234567890
                JWT_EXPIRATION:86400000
           - Then Run
            
    5. Start the Frontend
       + Implementation with VSCode:
       + Open the project in VSCode
       + Download NodeJs from https://nodejs.org/en/download
       + Open the Terminal -> New Terminal in VSCode
       + Run: cd web_client
              npm install
              npm run dev
       + If have problem npm.ps1 cannot be loaded:
           - Open Windows PowerShell as Administrator
           - Run: Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
           - Rerun:  cd web_client
                     npm install
                     npm run dev
       + Open Link http://localhost:5173/ to test the application
    
## Default Accounts:
   + Admin:


        username: admin,
        password: admin123
   + User:


        username: test,
        password: test123
    
## Features:
   + Chat with AI chatbot
   + Upload and analyze sales datasets (CSV/Excel) -> Sample dataset: Download here: https://excelx.com/practice-data/sales-retail/
   + Long-term memory for personalized responses
   + Role-based access control (Admin/User)
    
## Notes
   + The system uses a local LLM for data privacy.
   + This project is developed as part of a Bachelor thesis.
