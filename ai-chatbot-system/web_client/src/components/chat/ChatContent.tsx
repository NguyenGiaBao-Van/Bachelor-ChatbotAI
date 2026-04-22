import React, { useEffect, useRef, useState } from 'react'

import { Button, Input, List, Spin, Typography } from 'antd'
import {
  DownOutlined,
  PlusOutlined,
  SendOutlined
} from "@ant-design/icons";

import "./ChatContent.css";
import type { ChatMessage, Conversation } from '../helpers/types';

const { Title, Text } = Typography;

type Props = {
  conversation: Conversation | null;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  loading: boolean;
  sendingMessage: boolean;
};

const ChatContent: React.FC<Props> = ({ 
  conversation,
  messages,
  onSendMessage,
  loading,
  sendingMessage,
 }) => {
  
  const [input, setInput] = useState('');

  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const messageBoxRef = useRef<HTMLDivElement | null>(null);

  const shouldAutoScrollRef = useRef(true);

  const getDistanceFromBottom = () => {
    const container = messageBoxRef.current;
    if(!container) return 0;

    return container.scrollHeight - (container.scrollTop + container.clientHeight);
  }

  const checkIsNearBottom = () => {
    const distanceFromBottom = getDistanceFromBottom();
    const threshold = 80;
    const isNearBottom = distanceFromBottom <= threshold;

    shouldAutoScrollRef.current = isNearBottom;
    setShowScrollToBottom(!isNearBottom);
  }

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const container = messageBoxRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  };

  const handleSend = () => {
    if (!input.trim() || !conversation || sendingMessage) return;

    const messageToSend = input.trim();
    setInput('');
    onSendMessage(messageToSend);
  };

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToBottom('smooth');
    } else {
      setShowScrollToBottom(true);
    }
  }, [messages]);

  useEffect(() => {
    scrollToBottom('auto');
    shouldAutoScrollRef.current = true;
    setShowScrollToBottom(false);
  }, [conversation?.id]);

  return (
    <div className="content-container">

    { /**Title */}
      <div className="content-title-box">
        <Title level={4} className="content-title">
          {conversation?.title || 'Create new chat or choose an old chat'}
        </Title>
      </div>

    {/**Message */}
      <div className="content-message-wrapper">
        <div 
          ref={messageBoxRef}
          className="content-message-box"
          onScroll={checkIsNearBottom}
        >
          {loading ? (
            <Spin />
          ) : (
            <List
            dataSource={messages}
            locale={{emptyText: conversation ? "No message yet" : "Please choose a chat"}}
            renderItem={(msg) => (
              <List.Item
                className="content-message-list-item"
                style ={{
                  justifyContent:
                    msg.senderType === 'USER' ? 'flex-end' : 'flex-start',
                }}
              > 
                <div className="content-message-list-item-box"
                      style={{
                        background:
                        msg.senderType === 'USER' ? '#e6f4ff' : '#fff',
                      }}      
                >
                  <Text>{msg.content}</Text>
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
              scrollToBottom('smooth');
              shouldAutoScrollRef.current = true;
              setShowScrollToBottom(false);
            }}
          />
        )}

      </div>
      {/**Input */}
      <div className="content-input-box">
        <Button icon={<PlusOutlined />} />
        <Input
          className="content-input"
          placeholder="Please ask me something... "
          value={input}
          onChange={(e) => setInput(e.target.value)}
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
  )
}

export default ChatContent
