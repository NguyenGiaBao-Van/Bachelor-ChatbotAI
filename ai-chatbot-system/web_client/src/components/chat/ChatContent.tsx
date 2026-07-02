import React, { useEffect, useRef, useState } from "react";

import { Button, Input, List, Spin, Tag, Typography } from "antd";
import { DownOutlined, PlusOutlined, SendOutlined } from "@ant-design/icons";

import type { InputRef } from "antd";

import "./ChatContent.css";
import type { ChatMessage, Conversation } from "../../helpers/types";

const { Title, Text } = Typography;

type Props = {
  conversation: Conversation | null;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  loading: boolean;
  sendingMessage: boolean;
  inputValue: string;
  onInputChange: (value: string) => void;
  onOpenDatasetModal: () => void;
  onClearDataset: () => void;
};

const ChatContent: React.FC<Props> = ({
  conversation,
  messages,
  onSendMessage,
  loading,
  sendingMessage,
  inputValue,
  onInputChange,
  onOpenDatasetModal,
  onClearDataset,
}) => {
  //create ref for input
  const messageInputRef = useRef<InputRef>(null);

  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const messageBoxRef = useRef<HTMLDivElement | null>(null);

  const shouldAutoScrollRef = useRef(true);

  const getDistanceFromBottom = () => {
    const container = messageBoxRef.current;
    if (!container) return 0;

    return container.scrollHeight - (container.scrollTop + container.clientHeight);
  };

  const checkIsNearBottom = () => {
    const distanceFromBottom = getDistanceFromBottom();
    const threshold = 80;
    const isNearBottom = distanceFromBottom <= threshold;

    shouldAutoScrollRef.current = isNearBottom;
    setShowScrollToBottom(!isNearBottom);
  };

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    const container = messageBoxRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  };

  const handleSend = () => {
    if (!inputValue.trim() || !conversation || sendingMessage) return;
    onSendMessage(inputValue.trim());
  };

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToBottom("smooth");
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowScrollToBottom(true);
    }
  }, [messages]);

  useEffect(() => {
    scrollToBottom("auto");
    shouldAutoScrollRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowScrollToBottom(false);
  }, [conversation?.id]);

  const focusMessageInput = () => {
    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 50);
  };
  // auto focus Input when the other chat was chosen
  useEffect(() => {
    if (conversation?.id && !loading && !sendingMessage) {
      focusMessageInput();
    }
  }, [conversation?.id, loading, sendingMessage]);

  //auto focus input after the reply of chatbot
  useEffect(() => {
    if (!messages.length) return;

    const lastMessage = messages[messages.length - 1];

    if (lastMessage.senderType === "BOT") {
      focusMessageInput();
    }
  }, [messages]);

  return (
    <div className="content-container">
      {/**Title */}
      <div className="content-title-box">
        <Title level={4} className="content-title">
          {conversation?.title || "Create new chat or choose an old chat"}
        </Title>

        {conversation?.selectedDatasetName && (
          <Tag
            color="blue"
            closable
            onClose={(e) => {
              e.preventDefault();
              onClearDataset();
            }}
            style={{ marginBottom: 12 }}
          >
            Dataset: {conversation.selectedDatasetName}
          </Tag>
        )}
      </div>

      {/**Message */}
      <div className="content-message-wrapper">
        <div ref={messageBoxRef} className="content-message-box" onScroll={checkIsNearBottom}>
          {!conversation ? (
            <div className="empty-chat-state">Please create a new chat or choose an old chat</div>
          ) : loading ? (
            <Spin />
          ) : (
            <List
              dataSource={messages}
              locale={{ emptyText: conversation ? "No message yet" : "Please choose a chat" }}
              renderItem={(msg) => (
                <List.Item
                  className="content-message-list-item"
                  style={{
                    justifyContent: msg.senderType === "USER" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    className="content-message-list-item-box"
                    style={{
                      background: msg.senderType === "USER" ? "#e6f4ff" : "#fff",
                    }}
                  >
                    {msg.senderType === "BOT" && msg.isThinking ? (
                      <div className="thinking-dots">
                        <span>.</span>
                        <span>.</span>
                        <span>.</span>
                      </div>
                    ) : (
                      <Text>{msg.content}</Text>
                    )}
                  </div>
                </List.Item>
              )}
            />
          )}
        </div>

        {showScrollToBottom && (
          <Button
            className="scroll-to-bottom-button"
            type="primary"
            shape="circle"
            icon={<DownOutlined />}
            onClick={() => {
              scrollToBottom("smooth");
              shouldAutoScrollRef.current = true;
              setShowScrollToBottom(false);
            }}
          />
        )}
      </div>
      {/**Input */}
      <div className="content-input-box">
        <Button icon={<PlusOutlined />} disabled={!conversation} onClick={onOpenDatasetModal} />
        <Input
          ref={messageInputRef}
          className="content-input"
          placeholder="Please ask me something... "
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onPressEnter={handleSend}
          disabled={!conversation || sendingMessage}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={sendingMessage}
          disabled={!conversation}
        />
      </div>
    </div>
  );
};

export default ChatContent;
