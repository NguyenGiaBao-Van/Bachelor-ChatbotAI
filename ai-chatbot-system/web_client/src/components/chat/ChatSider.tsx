import {
  Button,
  Divider,
  Dropdown,
  Input,
  Layout,
  List,
  Modal,
  Spin,
  Typography,
  type InputRef,
  type MenuProps,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";

import "./ChatSider.css";
import type { Conversation } from "../../helpers/types";
import { useEffect, useRef, useState } from "react";
import useKeywordFilter from "../../hooks/helpersHooks/useKeywordFilter";
import Highlighter from "react-highlight-words";

const { Title, Text } = Typography;
const { Sider } = Layout;

type Props = {
  conversations: Conversation[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onCreateConversation: (title?: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onRenameConversation: (conversationId: string, newTitle: string) => void;
  loading: boolean;
};

const ChatSider: React.FC<Props> = ({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onCreateConversation,
  onDeleteConversation,
  onRenameConversation,
  loading,
}) => {
  const {
    searchText,
    setSearchText,
    filteredItems: filteredConversations,
  } = useKeywordFilter(conversations, [(item) => item.title, (item) => item.selectedDatasetName]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState("");

  const newChatInputRef = useRef<InputRef>(null);

  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [renameTitle, setRenameTitle] = useState("");
  const [renamingConversationId, setRenamingConversationId] = useState<string | null>(null);

  const renameChatInputRef = useRef<InputRef>(null);

  const openCreateChatModal = () => {
    setNewChatTitle("");
    setIsCreateModalOpen(true);
  };

  const handleCreateChat = () => {
    const finalTitle = newChatTitle.trim() || "New Chat";
    onCreateConversation(finalTitle);
    setIsCreateModalOpen(false);
    setNewChatTitle("");
  };

  useEffect(() => {
    if (isCreateModalOpen) {
      setTimeout(() => {
        newChatInputRef.current?.focus();
      }, 0);
    }
  }, [isCreateModalOpen]);

  const handleCancelModal = () => {
    setIsCreateModalOpen(false);
    setNewChatTitle("");
  };

  const openRenameModal = (conversation: Conversation) => {
    setRenamingConversationId(conversation.id);
    setRenameTitle(conversation.title);
    setIsRenameModalOpen(true);
  };

  const handleRenameChat = () => {
    if (!renamingConversationId) return;

    const finalTitle = renameTitle.trim();
    if (!finalTitle) return;

    onRenameConversation(renamingConversationId, finalTitle);
    setIsRenameModalOpen(false);
    setRenameTitle("");
    setRenamingConversationId(null);
  };

  useEffect(() => {
    if (isRenameModalOpen) {
      setTimeout(() => {
        renameChatInputRef.current?.focus();
        renameChatInputRef.current?.select();
      }, 0);
    }
  }, [isRenameModalOpen]);

  const handleCancelRenameModal = () => {
    setIsRenameModalOpen(false);
    setRenameTitle("");
    setRenamingConversationId(null);
  };

  const showDeleteConfirm = (conversation: Conversation) => {
    Modal.confirm({
      title: "Delete this chat?",
      content: "This chat will be removed from the list.",
      okText: "Delete",
      cancelText: "Cancel",
      maskClosable: true,
      okButtonProps: { danger: true },
      onOk: () => {
        onDeleteConversation(conversation.id);
      },
    });
  };

  return (
    <div>
      <Sider width={300} theme="light" className="sider">
        <div className="sider-container">
          <div className="sider-header">
            <div className="sider-title">
              <Title level={4} className="title">
                Chatbot AI
              </Title>
            </div>

            <Button type="primary" icon={<PlusOutlined />} block onClick={openCreateChatModal}>
              New Chat
            </Button>

            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Find chats..."
              prefix={<SearchOutlined />}
              allowClear
              style={{ marginTop: 8 }}
            />

            <Divider className="divider" />
          </div>

          <div className="sider-body">
            <Text className="sider-text">Saved Chats</Text>

            <div className="chat-list">
              {loading ? (
                <Spin />
              ) : (
                <List
                  dataSource={filteredConversations}
                  locale={{
                    emptyText: searchText ? "No matching chats" : "No chats yet",
                  }}
                  renderItem={(item) => {
                    const isActive = selectedConversationId === item.id;
                    const menuItems: MenuProps["items"] = [
                      {
                        key: "rename",
                        icon: <EditOutlined />,
                        label: "Rename",
                        onClick: () => openRenameModal(item),
                      },
                      {
                        key: "delete",
                        icon: <DeleteOutlined />,
                        danger: true,
                        label: "Delete",
                        onClick: () => showDeleteConfirm(item),
                      },
                    ];
                    return (
                      <List.Item
                        className="chat-list-items"
                        onClick={() => onSelectConversation(item.id)}
                        style={{
                          background: isActive ? "#e6f4ff" : "transparent",
                          border: isActive ? "1px solid #91caff" : "1px solid transparent",
                        }}
                      >
                        <div className="chat-sider-item-content">
                          <div className="find-chat-highlight-box">
                            <Text className="chat-title-ellipsis">
                              <Highlighter
                                highlightClassName="chat-highlight"
                                searchWords={searchText ? [searchText] : []}
                                autoEscape
                                textToHighlight={item.title ?? ""}
                              />
                            </Text>
                            {item.selectedDatasetName && (
                              <Text type="secondary" ellipsis style={{ fontSize: 12 }}>
                                <Highlighter
                                  highlightClassName="chat-highlight"
                                  searchWords={searchText ? [searchText] : []}
                                  autoEscape
                                  textToHighlight={item.selectedDatasetName}
                                />
                              </Text>
                            )}
                          </div>

                          <Dropdown
                            menu={{ items: menuItems }}
                            trigger={["click"]}
                            placement="bottomRight"
                          >
                            <Button
                              type="text"
                              icon={<MoreOutlined />}
                              className="chat-sider-more-button"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </Dropdown>
                        </div>
                      </List.Item>
                    );
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </Sider>

      <Modal
        title="Create New Chat"
        className="create-chat-modal"
        open={isCreateModalOpen}
        onOk={handleCreateChat}
        onCancel={handleCancelModal}
        okText="Create"
        cancelText="Cancel"
      >
        <Input
          ref={newChatInputRef}
          placeholder="Please enter your Chat name..."
          value={newChatTitle}
          onChange={(e) => setNewChatTitle(e.target.value)}
          onPressEnter={handleCreateChat}
          maxLength={255}
        />
      </Modal>

      <Modal
        title="Rename Chat"
        open={isRenameModalOpen}
        onOk={handleRenameChat}
        onCancel={handleCancelRenameModal}
        okText="Save"
        cancelText="Cancel"
      >
        <Input
          ref={renameChatInputRef}
          placeholder="Please enter your new chat name..."
          value={renameTitle}
          onChange={(e) => setRenameTitle(e.target.value)}
          onPressEnter={handleRenameChat}
          maxLength={255}
        />
      </Modal>
    </div>
  );
};

export default ChatSider;
