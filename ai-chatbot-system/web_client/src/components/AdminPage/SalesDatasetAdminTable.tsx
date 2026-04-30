
import { Button, Input, message, Modal, Space, Table, Tag, Tooltip, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import useSalesDataset from "../hooks/salesDataHooks/useSalesDataset";
import { useMemo, useState } from "react";
import type { DatasetPreviewResponse, SalesDataset } from "../helpers/types";
import { DeleteOutlined, EditOutlined, ReadOutlined } from "@ant-design/icons"
import "./SalesDatasetAdminTable.css"
import salesDataApi from "../../services/salesDataApi";

const { Text } = Typography;

const SalesDatasetAdminTable = () => {

    const { datasets, loading, uploadDataset ,updateDataset, deleteDataset, uploading, updating, deleting } = useSalesDataset();

    //state for upload file
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadName, setUploadName] = useState("");
    const [uploadDescription, setUploadDescription] = useState("");

    //state for update file
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedDataset, setSelectedDataset] = useState<SalesDataset | null>(null);
    const [updateValue, setUpdateValue] = useState("");

    //state for preview dataset
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewData, setPreviewData] = useState<DatasetPreviewResponse | null>(null);
    const [previewDatasetName, setPreviewDatasetName] = useState("");

    const textUpdate = <span>Update</span>;
    const textPreview = <span>Preview</span>;
    const textDelete = <span>Delete</span>;

    //function for Upload dataset
    const handleOpenUploadModal = () => {
        setIsUploadModalOpen(true);
    }

    const handleCloseUploadModal = () => {
        setIsUploadModalOpen(false);
        setUploadFile(null);
        setUploadName("");
        setUploadDescription("");
    }

    const handleUploadDataset = async () => {
        if (!uploadFile) {
            message.warning("Please choose a file first!")
            return;
        }

        try {
            await uploadDataset(uploadFile, uploadName, uploadDescription);
            message.success("Dataset uploaded successfully!");
            handleCloseUploadModal();
        } catch {
            message.error("Failed to upload dataset!");
        }
    }

    //function for Update dataset
    const handleOpenUpdateModal = (dataset: SalesDataset) => {
        setSelectedDataset(dataset);
        setUpdateValue(dataset.name);
        setIsUpdateModalOpen(true);
    }

    const handleCloseUpdateModal = () => {
        setSelectedDataset(null);
        setUpdateValue("");
        setIsUpdateModalOpen(false)
    }

    const handleUpdate = async () => {
        if(!selectedDataset || !updateValue.trim()) return;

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

    //function for preview dataset
    const handleOpenPreviewModal = async (dataset: SalesDataset) => {
    try {
        setPreviewLoading(true);
        setPreviewDatasetName(dataset.name);
        setIsPreviewModalOpen(true);

        const data = await salesDataApi.getDatasetPreview(dataset.id);
        setPreviewData(data);
    } catch {
        message.error("Failed to load dataset preview");
        setIsPreviewModalOpen(false);
    } finally {
        setPreviewLoading(false);
    }
    };

    const handleClosePreviewModal = () => {
        setIsPreviewModalOpen(false);
        setPreviewData(null);
        setPreviewDatasetName("");
    };

    //function for Delete dataset
    const handleDelete = (dataset: SalesDataset) => {
        Modal.confirm ({
            title: "Delete this dataset?",
            content: "This dataset will be removed from the active list.",
            okText: "Delete",
            cancelText:"Cancel",
            okButtonProps: {danger: true, loading: deleting},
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

    const columns: ColumnsType<SalesDataset> = useMemo(
        () => [
            {
                title: "Dataset Name",
                dataIndex: "name",
                key: "name",
                render: (value: string) => <Text strong>{value}</Text>,
            },
            {
                title: "Owner",
                dataIndex: "ownerUsername",
                key: "ownerUsername",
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
                render: (value: string) => <Tag>{value?.toUpperCase()}</Tag>,
            },
            {
                title: "Description",
                dataIndex: "description",
                key: "description",
                render: (value?: string) => value || "-",
            },
            {
                title: "Uploaded At",
                dataIndex: "uploadedAt",
                key: "uploadedAt",
            },
            {
                title: "Updated At",
                dataIndex: "updatedAt",
                key: "updatedAt",
            },
            {
                title: "Actions",
                key:"actions",
                render: (_, record: SalesDataset) => (
                    <Space>
                        <Tooltip placement="bottom" title={textPreview}>
                            <Button 
                                onClick={() => handleOpenPreviewModal(record)}
                                icon={<ReadOutlined />}
                            />
                        </Tooltip>
                        <Tooltip placement="bottom" title={textUpdate}>
                            <Button 
                                onClick={() => handleOpenUpdateModal(record)}
                                icon={<EditOutlined />}
                            />
                        </Tooltip>
                        
                        <Tooltip placement="bottom" title={textDelete}>
                            <Button 
                                onClick={() => handleDelete(record)}
                                icon={<DeleteOutlined />}
                            />
                        </Tooltip>

                    </Space>
                ),
            },
        ],
        [deleting]
    );
    //Change headers + rows into columns + datasource
    const previewColumns =
        previewData?.headers.map((header, index) => ({
            title: header,
            dataIndex: `col_${index}`,
            key: `col_${index}`,
        })) ?? [];

    const previewDataSource =
        previewData?.rows.map((row, rowIndex) => {
            const item: Record<string, string> & { key: string } = {
            key: `row_${rowIndex}`,
            };

            row.forEach((cell, colIndex) => {
            item[`col_${colIndex}`] = cell;
            });

            return item;
        }) ?? [];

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
                pagination={{ pageSize: 8 }}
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

                    {uploadFile && (
                        <Text type="secondary">Selected file: {uploadFile.name}</Text>
                    )}          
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
            <Modal
                title={`Preview Dataset: ${previewDatasetName}`}
                open={isPreviewModalOpen}
                onCancel={handleClosePreviewModal}
                footer={null}
                width={900}
            >
                {previewLoading ? (
                    <div>Loading preview...</div>
                ) : (
                    <Table
                    columns={previewColumns}
                    dataSource={previewDataSource}
                    pagination={false}
                    scroll={{ x: true }}
                    size="small"
                    />
                )}
            </Modal>
        </>
    )
}

export default SalesDatasetAdminTable;