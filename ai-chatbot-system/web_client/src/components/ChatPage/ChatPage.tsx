import React from "react";
import { Layout } from "antd";
import ChatLayout from "../layouts/ChatLayout";

const { Content } = Layout;

const ChatPage: React.FC = () => {
  return (
    <Layout style={{ height: "100%" }}>
      <Content style={{ height: "100%", overflow: "hidden" }}>
        <ChatLayout />
      </Content>
    </Layout>
  );
};

export default ChatPage;
