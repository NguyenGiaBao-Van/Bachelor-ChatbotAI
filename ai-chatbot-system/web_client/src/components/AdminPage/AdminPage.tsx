import { Card, Tabs, Typography } from "antd";

import "./AdminPage.css";
import SalesDatasetAdminTable from "../SalesDatasetAdmin/SalesDatasetAdminTable";
import UsersManagementTable from "../UsersManagementTable/UsersManagementTable";
import ConversationsManagementTable from "../ConversationsManagementTable/ConversationsManagementTable";
import UserMemoryManagementTable from "../UserMemoryManagementTable/UserMemoryManagementTable";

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
      children: <UsersManagementTable />,
    },
    {
      key: "conversations",
      label: "Conversations",
      children: <ConversationsManagementTable />,
    },
    {
      key: "user-memories",
      label: "User Memory",
      children: <UserMemoryManagementTable />,
    },
  ];
  return (
    <div className="admin-container">
      <Card>
        <Title level={3} className="admin-title">
          Admin Management
        </Title>
        <Paragraph>Manage uploaded sales datasets, users, and conversations.</Paragraph>

        <Tabs defaultActiveKey="datasets" items={items} />
      </Card>
    </div>
  );
};

export default AdminPage;
