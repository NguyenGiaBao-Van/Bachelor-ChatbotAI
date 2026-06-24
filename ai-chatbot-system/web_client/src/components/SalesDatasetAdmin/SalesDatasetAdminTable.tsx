import { Button, Input, message, Modal, Space, Table, Tag, Tooltip, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import useSalesDataset from "../../hooks/salesDataHooks/useSalesDataset";
import { useState } from "react";
import type { SalesDataset } from "../../helpers/types";
import { DeleteOutlined, EditOutlined, ReadOutlined } from "@ant-design/icons";
import "./SalesDatasetAdminTable.css";
import DatasetPreviewModal from "../DatasetPreviewModal/DatasetPreviewModal";
import useDatasetPreview from "../../hooks/helpersHooks/useDatasetPreview";
import useTableColumnSearch from "../../hooks/helpersHooks/useTableColumnSearch";
import Highlighter from "react-highlight-words";
import { formatDateTimeStandard } from "../../helpers/formatDateTimeStandard";

const { Text } = Typography;

const SalesDatasetAdminTable = () => {
  const {
    datasets,
    loading,
    uploadDataset,
    updateDataset,
    deleteDataset,
    uploading,
    updating,
    deleting,
  } = useSalesDataset();

  const {
    isPreviewModalOpen,
    previewLoading,
    previewData,
    previewDatasetName,
    handleOpenPreviewModal,
    handleClosePreviewModal,
  } = useDatasetPreview();

  const { searchText, searchedColumn, getColumnSearchProps } = useTableColumnSearch<SalesDataset>();

  //state for upload file
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadName, setUploadName] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");

  //state for update file
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<SalesDataset | null>(null);
  const [updateValue, setUpdateValue] = useState("");

  const textUpdate = <span>Update</span>;
  const textPreview = <span>Preview</span>;
  const textDelete = <span>Delete</span>;

  //function for Upload dataset
  const handleOpenUploadModal = () => {
    setIsUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setUploadFile(null);
    setUploadName("");
    setUploadDescription("");
  };

  const handleUploadDataset = async () => {
    if (!uploadFile) {
      message.warning("Please choose a file first!");
      return;
    }

    try {
      await uploadDataset(uploadFile, uploadName, uploadDescription);
      message.success("Dataset uploaded successfully!");
      handleCloseUploadModal();
    } catch {
      message.error("Failed to upload dataset!");
    }
  };

  //function for Update dataset
  const handleOpenUpdateModal = (dataset: SalesDataset) => {
    setSelectedDataset(dataset);
    setUpdateValue(dataset.name);
    setIsUpdateModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setSelectedDataset(null);
    setUpdateValue("");
    setIsUpdateModalOpen(false);
  };

  const handleUpdate = async () => {
    if (!selectedDataset || !updateValue.trim()) return;

    try {
      await updateDataset(selectedDataset.id, {
        name: updateValue.trim(),
        description: selectedDataset.description ?? "",
      });
      message.success("Dataset updated successfully!");
      handleCloseUpdateModal();
    } catch {
      message.error("Fail to update dataset!");
    }
  };

  //function for Delete dataset
  const handleDelete = (dataset: SalesDataset) => {
    Modal.confirm({
      title: "Delete this dataset?",
      content: "This dataset will be removed from the active list.",
      okText: "Delete",
      cancelText: "Cancel",
      okButtonProps: { danger: true, loading: deleting },
      onOk: async () => {
        try {
          await deleteDataset(dataset.id);
          message.success("Dataset deleted successfully!");
        } catch {
          message.error("Fail to delete dataset!");
        }
      },
    });
  };

  const columns: ColumnsType<SalesDataset> = [
    {
      title: "Dataset Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      ...getColumnSearchProps("name", "dataset name"),
      render: (value: string) => (
        <Text strong>
          {searchedColumn === "name" ? (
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
      filters: Array.from(new Set(datasets.map((d) => d.ownerUsername))).map((owner) => ({
        text: owner,
        value: owner,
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
      title: "Original File",
      dataIndex: "originalFileName",
      key: "originalFileName",
    },
    {
      title: "Type",
      dataIndex: "fileType",
      key: "fileType",
      filters: Array.from(new Set(datasets.map((d) => d.fileType))).map((type) => ({
        text: type.toUpperCase(),
        value: type,
      })),
      onFilter: (value, record) => record.fileType === value,
      sorter: (a, b) => a.fileType.localeCompare(b.fileType),
      render: (value: string) => <Tag>{value?.toUpperCase()}</Tag>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      sorter: (a, b) => a.name.localeCompare(b.name),
      ...getColumnSearchProps("description"),
      render: (value?: string) => {
        const finalValue = value || "-";

        return searchedColumn === "description" ? (
          <Highlighter
            highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
            searchWords={searchText ? [searchText] : []}
            autoEscape
            textToHighlight={finalValue}
          />
        ) : (
          finalValue
        );
      },
    },
    {
      title: "Uploaded At",
      dataIndex: "uploadedAt",
      key: "uploadedAt",
      sorter: (a, b) =>
        new Date(a.uploadedAt ?? 0).getTime() - new Date(b.uploadedAt ?? 0).getTime(),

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
      render: (_, record: SalesDataset) => (
        <Space>
          <Tooltip placement="bottom" title={textPreview}>
            <Button onClick={() => handleOpenPreviewModal(record)} icon={<ReadOutlined />} />
          </Tooltip>
          <Tooltip placement="bottom" title={textUpdate}>
            <Button onClick={() => handleOpenUpdateModal(record)} icon={<EditOutlined />} />
          </Tooltip>

          <Tooltip placement="bottom" title={textDelete}>
            <Button onClick={() => handleDelete(record)} icon={<DeleteOutlined />} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="datasets-button">
        <Button type="primary" onClick={handleOpenUploadModal}>
          Upload Dataset
        </Button>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={datasets}
        loading={loading}
        pagination={false}
        scroll={{ y: "calc(100vh - 380px)" as string }}
      />
      <Modal
        title="Upload Dataset"
        open={isUploadModalOpen}
        onOk={handleUploadDataset}
        onCancel={handleCloseUploadModal}
        confirmLoading={uploading}
        okText="Upload"
        cancelText="Cancel"
      >
        <div className="upload-input">
          <Input
            value={uploadName}
            onChange={(e) => setUploadName(e.target.value)}
            placeholder="Datasetname..."
          />
          <Input.TextArea
            value={uploadDescription}
            onChange={(e) => setUploadDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={3}
          />
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              setUploadFile(file);
            }}
          />

          {uploadFile && <Text type="secondary">Selected file: {uploadFile.name}</Text>}
        </div>
      </Modal>
      <Modal
        title="Update Dataset"
        open={isUpdateModalOpen}
        onOk={handleUpdate}
        onCancel={handleCloseUpdateModal}
        confirmLoading={updating}
        okText="Save"
        cancelText="Cancel"
      >
        <Input
          value={updateValue}
          onChange={(e) => setUpdateValue(e.target.value)}
          placeholder="Enter new dataset name..."
        />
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

export default SalesDatasetAdminTable;
