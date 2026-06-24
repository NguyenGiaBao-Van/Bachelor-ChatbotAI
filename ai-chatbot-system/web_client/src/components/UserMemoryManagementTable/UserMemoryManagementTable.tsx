import { Button, Input, message, Modal, Space, Table, Tooltip, Typography } from "antd";
import useUserMemoryAdmin from "../../hooks/managementHooks/useUserMemoryAdmin";
import useTableColumnSearch from "../../hooks/helpersHooks/useTableColumnSearch";
import type {
  CreateUserMemoryByAdminRequest,
  UserMemoryManagementResponse,
} from "../../helpers/types";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import Highlighter from "react-highlight-words";

import "./UserMemoryManagementTable.css";
import { useState } from "react";
import { formatDateTimeStandard } from "../../helpers/formatDateTimeStandard";

const { Text } = Typography;
const { TextArea } = Input;

const UserMemoryManagementTable = () => {
  const {
    userMemories,
    loadingUserMemories,
    createUserMemory,
    creatingUserMemory,
    updateUserMemory,
    updatingUserMemory,
    deleteUserMemory,
    deletingUserMemory,
  } = useUserMemoryAdmin();

  const { searchText, searchedColumn, getColumnSearchProps } =
    useTableColumnSearch<UserMemoryManagementResponse>();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createUsername, setCreateUsername] = useState("");
  const [createContent, setCreateContent] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<UserMemoryManagementResponse | null>(null);
  const [editContent, setEditContent] = useState("");

  const textUpdate = <span>Update</span>;
  const textDelete = <span>Delete</span>;

  const handleOpenCreateModal = () => {
    setCreateUsername("");
    setCreateContent("");
    setIsCreateModalOpen(true);
  };

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
    setCreateUsername("");
    setCreateContent("");
  };

  const handleCreateMemory = async () => {
    const payload: CreateUserMemoryByAdminRequest = {
      username: createUsername.trim(),
      content: createContent.trim(),
    };

    if (!payload.username || !payload.content) {
      message.warning("Please enter username and memory content");
      return;
    }

    try {
      await createUserMemory(payload);
      message.success("Memory created successfully");
      handleCloseCreateModal();
    } catch {
      message.error("Failed to create memory");
    }
  };

  const handleOpenEditModal = (memory: UserMemoryManagementResponse) => {
    setEditingMemory(memory);
    setEditContent(memory.content);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditingMemory(null);
    setEditContent("");
    setIsEditModalOpen(false);
  };

  const handleUpdateMemory = async () => {
    if (!editingMemory) return;

    const finalContent = editContent.trim();
    if (!finalContent) {
      message.warning("Please enter memory content");
      return;
    }

    try {
      await updateUserMemory(editingMemory.id, { content: finalContent });
      message.success("Memory updated successfully");
      handleCloseEditModal();
    } catch {
      message.error("Failed to update memory");
    }
  };

  const handleDeleteMemory = (memory: UserMemoryManagementResponse) => {
    Modal.confirm({
      title: "Delete this memory?",
      content: "This memory will be permanently removed.",
      okText: "Delete",
      cancelText: "Cancel",
      okButtonProps: {
        danger: true,
        loading: deletingUserMemory,
      },
      onOk: async () => {
        try {
          await deleteUserMemory(memory.id);
          message.success("Memory deleted successfully");
        } catch {
          message.error("Failed to delete memory");
        }
      },
    });
  };

  const columns: ColumnsType<UserMemoryManagementResponse> = [
    {
      title: "User",
      dataIndex: "username",
      key: "username",
      sorter: (a, b) => a.username.localeCompare(b.username),
      ...getColumnSearchProps("username", "username"),
      render: (value: string) => (
        <Text strong>
          {searchedColumn === "username" ? (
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
      title: "Memory Content",
      dataIndex: "content",
      key: "content",
      ellipsis: true,
      render: (value: string) => value || "-",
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
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Tooltip placement="bottom" title={textUpdate}>
            <Button icon={<EditOutlined />} onClick={() => handleOpenEditModal(record)} />
          </Tooltip>
          <Tooltip placement="bottom" title={textDelete}>
            <Button danger icon={<DeleteOutlined />} onClick={() => handleDeleteMemory(record)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="create-memory-button">
        <Button type="primary" onClick={handleOpenCreateModal}>
          Create Memory
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={userMemories}
        loading={loadingUserMemories}
        pagination={false}
        scroll={{ y: "calc(100vh - 380px)" as string }}
      />

      <Modal
        title="Create User Memory"
        open={isCreateModalOpen}
        onOk={handleCreateMemory}
        onCancel={handleCloseCreateModal}
        confirmLoading={creatingUserMemory}
        okText="Save"
        cancelText="Cancel"
      >
        <Input
          value={createUsername}
          onChange={(e) => setCreateUsername(e.target.value)}
          placeholder="Enter username..."
          style={{ marginBottom: 12 }}
        />

        <TextArea
          value={createContent}
          onChange={(e) => setCreateContent(e.target.value)}
          placeholder="Enter memory content..."
          rows={4}
        />
      </Modal>

      <Modal
        title="Edit User Memory"
        open={isEditModalOpen}
        onOk={handleUpdateMemory}
        onCancel={handleCloseEditModal}
        confirmLoading={updatingUserMemory}
        okText="Save"
        cancelText="Cancel"
      >
        <Input value={editingMemory?.username ?? ""} disabled style={{ marginBottom: 12 }} />

        <TextArea
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          placeholder="Enter memory content..."
          rows={4}
        />
      </Modal>
    </>
  );
};

export default UserMemoryManagementTable;
