

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
//import { AuthProvider } from "./auth/AuthContext";
import './App.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      
        <BrowserRouter>
          <App />
        </BrowserRouter>
      
    </QueryClientProvider> );
}

export default App
