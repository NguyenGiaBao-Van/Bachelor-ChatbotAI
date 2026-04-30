import { Button, Layout, Modal } from "antd";
import "./ChatLayout.css"
import ChatSider from "../components/chat/ChatSider";
import ChatContent from "../components/chat/ChatContent";
import useChat from "../components/hooks/chatHooks/useChat";
import { useState } from "react";
import useSalesDataset from "../components/hooks/salesDataHooks/useSalesDataset";
import type { SalesDataset } from "../components/helpers/types";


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
    selectedDatasetForConversation,
    clearDatasetForConversation
  } = useChat();

  const { datasets, loading: loadingDatasets } = useSalesDataset();

  //create draft for each chat
  const [messageDraft, setMessageDraft] = useState<Record<string, string>>({});

  const currentDraft = selectedConversationId 
      ? messageDraft[selectedConversationId] ?? ""
      : "";

  const [isDatasetModalOpen, setIsDatasetModalOpen] = useState(false);

  const handleDraftChange = (value: string) => {
    if (!selectedConversationId) return;

    setMessageDraft((prev) => ({
      ...prev,
      [selectedConversationId]: value,
    }));
  };

  //for send message
  const handleSendMessage = (messages: string) => {
    if (!selectedConversationId) return;
    
    sendMessage(messages);

    setMessageDraft((prev) => ({
      ...prev,
      [selectedConversationId]: "",
    }));
  };

  //for add dataset into conversation
  const handleOpenDatasetModal = () => {
    if (!selectedConversationId) return;
    setIsDatasetModalOpen(true);
  };

  const handleCloseDatasetModal = () => {
    setIsDatasetModalOpen(false);
  }

  const handleSelectDataset = async (datasetId: string) => {
    if (!selectedConversationId) return;

    await selectedDatasetForConversation(selectedConversationId, datasetId);
    setIsDatasetModalOpen(false);
  }

  const handleClearDataset = async () => {
    if (!selectedConversationId) return;

    await clearDatasetForConversation(selectedConversationId);
    setIsDatasetModalOpen(false);
  }

  return (
    <>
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
              onOpenDatasetModal={handleOpenDatasetModal}
            />
          </Content>
        </Layout>
      </Layout>

      <Modal
        title="Select Dataset for This Chat"
        open={isDatasetModalOpen}
        onCancel={handleCloseDatasetModal}
        footer={null}
      >
        <div className="add-dataset-modal">
          {selectedConversation?.selectedDatasetName && (
              <Button danger onClick={handleClearDataset}>
                Remove Current Dataset
              </Button>
          )}

          {loadingDatasets ? (
            <div>Loading datasets...</div>
          ): (
            datasets.map((dataset: SalesDataset) => (
              <Button
                key={dataset.id}
                block
                onClick={() => handleSelectDataset(dataset.id)}
              >
                {dataset.name}
              </Button>
            ))
          )}
        </div>
      </Modal>
    </>
  );
};
export default ChatLayout;