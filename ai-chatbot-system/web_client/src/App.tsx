import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import LoginForm from "./components/LoginForm/LoginForm";
import ProtectedRoute from "./components/route/ProtectedRoute";
import ChatPage from "./components/ChatPage/ChatPage";
import Navbar from "./components/Navbar/Navbar";
import { Layout } from "antd";
import { Content } from "antd/es/layout/layout";
import AdminPage from "./components/AdminPage/AdminPage";
import AdminRoute from "./components/route/AdminRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginForm />} />

      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <Layout style={{ height: "100vh", overflow: "hidden" }}>
              <Navbar />
              <Content
                style={{
                  height: "calc(100vh - 105px)",
                  overflow: "hidden",
                }}
              >
                <ChatPage />
              </Content>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Layout style={{ height: "100vh", overflow: "hidden" }}>
              <Navbar />
              <Content
                style={{
                  height: "calc(100vh - 105px)",
                  overflow: "auto",
                  background: "#f5f5f5",
                }}
              >
                <AdminPage />
              </Content>
            </Layout>
          </AdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}

export default App;
