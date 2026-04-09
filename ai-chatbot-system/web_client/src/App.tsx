
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css'
import LoginForm from "./components/LoginForm/LoginForm";
import ProtectedRoute from './components/route/ProtectedRoute';
import ChatPage from './components/ChatPage/ChatPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';


function App() {

  const querryClient = new QueryClient();

  return (
    <QueryClientProvider client={querryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginForm />}  />
          
          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
            />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );  
          
}

export default App
