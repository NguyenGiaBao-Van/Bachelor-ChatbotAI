import { Button, Divider, Layout, List, Popconfirm, Spin, Typography } from "antd";
import {
    DeleteOutlined,
  PlusOutlined,
  SearchOutlined
} from "@ant-design/icons";

import "./ChatSider.css";
import type { Conversation } from "../helpers/types";

const { Title, Text }= Typography
const { Sider } = Layout;

type Props = {
  conversations: Conversation[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onCreateConversation: (title?: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  loading: boolean;
};


const ChatSider: React.FC<Props> = ({ 
    conversations,
    selectedConversationId,
    onSelectConversation,
    onCreateConversation,
    onDeleteConversation,
    loading
 }) => {

    return (
        <Sider
            width={300}
            theme="light"
            className="sider"
        >
            <div className="sider-title">
                <Title level={4} className="title">
                    Chatbot AI
                </Title>
            </div>

            <Button type="primary" icon={<PlusOutlined />} block onClick={() => onCreateConversation()}>
                New Chat
            </Button>

            <Button icon={<SearchOutlined />} block style={{ marginTop: 8 }}>
                Find Chats
            </Button>
            
            <Divider className="divider" />

            <div>
                <Text className="sider-text">
                    Saved Chats
                </Text>

                <div className="chat-list">
                    {loading ? (
                         <Spin />
                    ) : (
                        <List
                            dataSource={conversations}
                            renderItem={(item) => {
                                const isActive = selectedConversationId === item.id;
                                return(
                                    <List.Item
                                        className="chat-list-items"
                                        onClick={() => onSelectConversation(item.id)}
                                        style={{
                                            background: isActive ? "#e6f4ff" : "transparent",
                                            border: isActive ? "1px solid #91caff" : "1px solid transparent",
                                        }}
                                        actions={[
                                            <Popconfirm
                                                key="delete"
                                                title="Delete this conversation?"
                                                okText="Delete"
                                                cancelText="Cancel"
                                                onConfirm={(e) => {
                                                    e?.stopPropagation();
                                                    onDeleteConversation(item.id);
                                                }} 
                                            >
                                                <DeleteOutlined 
                                                    onClick={(e) => e.stopPropagation}
                                                    style={{color:"#ff4d4f"}}
                                                />
                                            </Popconfirm>,               
                                        ]}
                                    >
                                        <Text ellipsis style={{ maxWidth: 180 }}>
                                            {item.title}
                                        </Text>
                                        
                                    </List.Item>
                                )
                            }}
                        />        
                    )}  
                </div>
            </div>
        </Sider>
    )
}

export default ChatSider;
