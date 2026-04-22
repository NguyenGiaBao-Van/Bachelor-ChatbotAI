import { Layout } from "antd";
import "./ChatLayout.css"
import ChatSider from "../components/chat/ChatSider";
import ChatContent from "../components/chat/ChatContent";
import useChat from "../components/hooks/chatHooks/useChat";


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
    sendMessage,
    deleteConversation,
  } = useChat();
  

  return (
    <Layout className="layout-container">
      <ChatSider 
        conversations={conversations}
        selectedConversationId={selectedConversationId}
        onSelectConversation={setSelectedConversationId}
        onCreateConversation={createConversation}
        onDeleteConversation={deleteConversation}
        loading={loadingConversations}

      />
      <Layout>
        <Content className="layout-content">
          <ChatContent 
            conversation={selectedConversation}
            messages={messages}
            onSendMessage={sendMessage}
            loading={loadingMessages}
            sendingMessage={sendingMessage}
          />
        </Content>
      </Layout>
    </Layout>
  );
};
export default ChatLayout;