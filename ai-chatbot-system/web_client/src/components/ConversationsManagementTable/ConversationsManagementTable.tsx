import type { ColumnsType } from "antd/es/table";
import useConversationsManagement from "../../hooks/managementHooks/useConversationsManagement";

import { Table, Tag, Typography } from "antd";
import type { ConversationsManagementResponse } from "../../helpers/types";
import useTableColumnSearch from "../../hooks/helpersHooks/useTableColumnSearch";
import Highlighter from "react-highlight-words";

import { formatDateTimeStandard } from "../../helpers/formatDateTimeStandard";

const { Text } = Typography;

const ConversationsManagementTable = () => {
  const { conversations, loadingConversations } = useConversationsManagement();

  const { searchText, searchedColumn, getColumnSearchProps } =
    useTableColumnSearch<ConversationsManagementResponse>();

  const columns: ColumnsType<ConversationsManagementResponse> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      ...getColumnSearchProps("title", "title"),
      render: (value: string) => (
        <Text strong>
          {searchedColumn === "title" ? (
            <Highlighter
              highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
              searchWords={searchText ? [searchText] : []}
              autoEscape
              textToHighlight={String(value ?? "")}
            />
          ) : (
            value
          )}
        </Text>
      ),
    },
    {
      title: "Owner",
      dataIndex: "ownerUsername",
      key: "ownerUsername",
      filters: Array.from(new Set(conversations.map((c) => c.ownerUsername))).map((username) => ({
        text: username,
        value: username,
      })),
      onFilter: (value, record) => record.ownerUsername === value,
      sorter: (a, b) => a.ownerUsername.localeCompare(b.ownerUsername),
      render: (ownerUsername: string) =>
        ownerUsername === "admin" ? (
          <Tag color="red">ADMIN</Tag>
        ) : ownerUsername === "user" ? (
          <Tag color="green">USER</Tag>
        ) : (
          <Tag color="blue">{ownerUsername}</Tag>
        ),
    },
    {
      title: "Selected Dataset",
      dataIndex: "selectedDatasetName",
      key: "selectedDatasetName",
      filters: Array.from(
        new Set(conversations.map((c) => c.selectedDatasetName).filter(Boolean))
      ).map((name) => ({
        text: name as string,
        value: name as string,
      })),
      onFilter: (value, record) => record.selectedDatasetName === value,
      render: (value: string | null) => (value ? <Tag color="blue">{value}</Tag> : "-"),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      sorter: (a, b) => new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime(),
      render: (value?: string) => formatDateTimeStandard(value),
    },
    {
      title: "Updated At",
      dataIndex: "updatedAt",
      key: "updatedAt",
      sorter: (a, b) => new Date(a.updatedAt ?? 0).getTime() - new Date(b.updatedAt ?? 0).getTime(),
      render: (value?: string) => formatDateTimeStandard(value) || "-",
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={conversations}
      loading={loadingConversations}
      pagination={false}
      scroll={{ y: "calc(100vh - 380px)" as string }}
    />
  );
};

export default ConversationsManagementTable;
