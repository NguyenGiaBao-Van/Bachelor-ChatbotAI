import { Modal, Table } from "antd";
import type { DatasetPreviewResponse } from "../../helpers/types";

type Props = {
  open: boolean;
  loading: boolean;
  previewData: DatasetPreviewResponse | null;
  previewDatasetName: string;
  onClose: () => void;
};

const DatasetPreviewModal = ({
  open,
  loading,
  previewData,
  previewDatasetName,
  onClose,
}: Props) => {
  const previewColumns =
    previewData?.headers.map((header, index) => ({
      title: header,
      dataIndex: `col_${index}`,
      key: `col_${index}`,
      ellipsis: true,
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
    <Modal
      title={`Preview Dataset: ${previewDatasetName}`}
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
    >
      {loading ? (
        <div>Loading preview...</div>
      ) : !previewData ? (
        <div>No preview data available.</div>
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
  );
};

export default DatasetPreviewModal;
