import { useState } from "react";
import useUsersManagement from "../../hooks/managementHooks/useUsersManagement";
import "./UsersManagementTable.css";

import { Button, Form, Input, Modal, Select, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { UsersManagementResponse } from "../../helpers/types";
import useTableColumnSearch from "../../hooks/helpersHooks/useTableColumnSearch";
import Highlighter from "react-highlight-words";
import { formatDateTimeStandard } from "../../helpers/formatDateTimeStandard";

const { Text } = Typography;

const UsersManagementTable = () => {
  const { users, loadingUsers, createUser, creatingUser, updateUserActive, updatingUserActive } =
    useUsersManagement();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [form] = Form.useForm();

  const { searchText, searchedColumn, getColumnSearchProps } =
    useTableColumnSearch<UsersManagementResponse>();

  const handleOpenCreateModal = () => {
    setIsCreateModalOpen(true);
  };

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
    form.resetFields();
  };

  const handleCreateUser = async () => {
    try {
      const values = await form.validateFields();

      await createUser({
        username: values.username,
        password: values.password,
        role: values.role,
      });

      message.success("User created successfully");
      handleCloseCreateModal();
    } catch (error) {
      if (error instanceof Error) {
        message.error(error.message);
      }
    }
  };

  const handleToggleUserActive = async (userId: string, currentActive: boolean) => {
    try {
      await updateUserActive(userId, !currentActive);
      message.success(currentActive ? "User has been set to inactive" : "User has been activated");
    } catch (error) {
      if (error instanceof Error) {
        message.error(error.message);
      } else {
        message.error("Failed to update user status");
      }
    }
  };

  const columns: ColumnsType<UsersManagementResponse> = [
    {
      title: "Username",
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
      title: "Active",
      dataIndex: "active",
      key: "active",
      filters: [
        { text: "Active", value: true },
        { text: "Inactive", value: false },
      ],
      onFilter: (value, record) => record.active === value,
      sorter: (a: UsersManagementResponse, b: UsersManagementResponse) =>
        Number(a.active) - Number(b.active),
      render: (active: boolean) =>
        active ? <Tag color="green">Active</Tag> : <Tag color="red">Inactive</Tag>,
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      filters: [
        { text: "ADMIN", value: "ADMIN" },
        { text: "USER", value: "USER" },
      ],
      onFilter: (value, record) => record.role === value,
      sorter: (a, b) => a.role.localeCompare(b.role),
      render: (role: string) =>
        role === "ADMIN" ? (
          <Tag color="red">ADMIN</Tag>
        ) : role === "USER" ? (
          <Tag color="green">USER</Tag>
        ) : (
          <Tag color="blue">{role}</Tag>
        ),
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
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="primary"
          danger={record.active}
          loading={updatingUserActive}
          onClick={() => handleToggleUserActive(record.id, record.active)}
        >
          {record.active ? "Inactive" : "Active"}
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="create-user-button">
        <Button type="primary" onClick={handleOpenCreateModal}>
          Create User
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loadingUsers}
        pagination={false}
        scroll={{ y: "calc(100vh - 380px)" as string }}
      />

      <Modal
        title="Create User"
        open={isCreateModalOpen}
        onOk={handleCreateUser}
        onCancel={handleCloseCreateModal}
        confirmLoading={creatingUser}
        okText="Create"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Please enter username" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: "Please choose role" }]}
          >
            <Select
              options={[
                { value: "ADMIN", label: "ADMIN" },
                { value: "USER", label: "USER" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default UsersManagementTable;
