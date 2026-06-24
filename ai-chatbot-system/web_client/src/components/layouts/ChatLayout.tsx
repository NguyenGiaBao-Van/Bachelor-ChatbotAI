import { Button, Layout, Modal } from "antd";
import "./ChatLayout.css";
import ChatSider from "../chat/ChatSider";
import ChatContent from "../chat/ChatContent";
import useChat from "../../hooks/chatHooks/useChat";
import { useState } from "react";
import useSalesDataset from "../../hooks/salesDataHooks/useSalesDataset";
import DatasetPreviewModal from "../DatasetPreviewModal/DatasetPreviewModal";
import useDatasetPreview from "../../hooks/helpersHooks/useDatasetPreview";

const { Content } = Layout;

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
    clearDatasetForConversation,
  } = useChat();

  const { datasets, loading: loadingDatasets } = useSalesDataset();

  const {
    isPreviewModalOpen,
    previewLoading,
    previewData,
    previewDatasetName,
    handleOpenPreviewModal,
    handleClosePreviewModal,
  } = useDatasetPreview();

  //create draft for each chat
  const [messageDraft, setMessageDraft] = useState<Record<string, string>>({});

  const [isDatasetModalOpen, setIsDatasetModalOpen] = useState(false);

  const currentDraft = selectedConversationId ? (messageDraft[selectedConversationId] ?? "") : "";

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
  };

  const handleSelectDataset = async (datasetId: string) => {
    if (!selectedConversationId) return;

    await selectedDatasetForConversation(selectedConversationId, datasetId);
    setIsDatasetModalOpen(false);
  };

  const handleClearDataset = async () => {
    if (!selectedConversationId) return;

    await clearDatasetForConversation(selectedConversationId);
  };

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
              onClearDataset={handleClearDataset}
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
          {loadingDatasets ? (
            <div>Loading datasets...</div>
          ) : (
            datasets.map((dataset) => {
              const isSelected = selectedConversation?.selectedDatasetId === dataset.id;

              return (
                <div key={dataset.id} className="dataset-item">
                  <div className="dataset-item-info">
                    <div className="dataset-item-name">{dataset.name}</div>
                    <div className="dataset-item-meta">
                      {dataset.fileType.toUpperCase()} • {dataset.ownerUsername}
                    </div>
                  </div>

                  <div className="dataset-item-actions">
                    <Button
                      onClick={() => handleOpenPreviewModal(dataset)}
                      loading={previewLoading}
                    >
                      Preview
                    </Button>

                    <Button
                      type="primary"
                      disabled={isSelected}
                      onClick={() => handleSelectDataset(dataset.id)}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Modal>

      <DatasetPreviewModal
        open={isPreviewModalOpen}
        loading={previewLoading}
        previewData={previewData}
        previewDatasetName={previewDatasetName}
        onClose={handleClosePreviewModal}
      />
    </>
  );
};
export default ChatLayout;
