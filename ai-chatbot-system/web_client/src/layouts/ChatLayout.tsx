import { Layout } from "antd";
import "./ChatLayout.css"
import ChatSider from "../components/chat/ChatSider";
import ChatContent from "../components/chat/ChatContent";
import useChat from "../components/hooks/chatHooks/useChat";
import { useState } from "react";


const { Content } = Layout

const ChatLayout: React.FC = () => {

  const {
    conversations,
    messages,
    selectedConversationId,
    selectedConversation,
    loadingConversations,
    loadingMessages,
    sendingMessage,
    setSelectedConversationId,
    createConversation,
    renameConversation,
    sendMessage,
    deleteConversation,
  } = useChat();

  //create draft for each chat
  const [messageDraft, setMessageDraft] = useState<Record<string, string>>({});

  const currentDraft = selectedConversationId 
      ? messageDraft[selectedConversationId] ?? ""
      : "";

  const handleDraftChange = (value: string) => {
    if (!selectedConversationId) return;

    setMessageDraft((prev) => ({
      ...prev,
      [selectedConversationId]: value,
    }));
  };

  const handleSendMessage = (messages: string) => {
    if (!selectedConversationId) return;
    
    sendMessage(messages);

    setMessageDraft((prev) => ({
      ...prev,
      [selectedConversationId]: "",
    }));
  };

  return (
    <Layout className="layout-sider">
      <ChatSider 
        conversations={conversations}
        selectedConversationId={selectedConversationId}
        onSelectConversation={setSelectedConversationId}
        onCreateConversation={createConversation}
        onRenameConversation={renameConversation}
        onDeleteConversation={deleteConversation}
        loading={loadingConversations}

      />
      <Layout>
        <Content className="layout-content">
          <ChatContent 
            conversation={selectedConversation}
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={loadingMessages}
            sendingMessage={sendingMessage}
            inputValue={currentDraft}
            onInputChange={handleDraftChange}
          />
        </Content>
      </Layout>
    </Layout>
  );
};
export default ChatLayout;