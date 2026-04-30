import { Card, Tabs, Typography } from "antd"

import "./AdminPage.css"
import SalesDatasetAdminTable from "./SalesDatasetAdminTable";

const { Title, Paragraph } = Typography;

const AdminPage = () => {
    const items = [
        {
            key: "datasets",
            label: "Sales Datasets",
            children: <SalesDatasetAdminTable />,
        },
        {
            key: "users",
            label: "Users",
            children: <div>Users management will be added next.</div>, 
        },
        {
            key: "conversations",
            label: "Conversations",
            children: <div>Conversation management will be added next.</div>,
        },
    ];
    return (
        <div className="admin-container">
            <Card>
                <Title level={3} className="admin-title">
                    Admin Management    
                </Title>    
                <Paragraph>
                    Manage uploaded sales datasets, users, and conversations.
                </Paragraph>

                <Tabs defaultActiveKey="datasets" items={items} />
            </Card>            
        </div>
    )
}

export default AdminPage
