/**
 * Catalog Delete Modal Component
 *
 * Confirmation modal for deleting catalog items (soft or hard delete).
 */

"use client";

import { useState } from "react";
import {
  Modal,
  Text,
  Button,
  Group,
  Checkbox,
  Alert,
  Stack,
} from "@mantine/core";
import { MdWarning } from "react-icons/md";
import { notifications } from "@mantine/notifications";
import { adminCatalogService } from "../../services/adminCatalogService";
import type { CatalogItem } from "../../types/admin.types";
import styles from "./CatalogDeleteModal.module.scss";

interface CatalogDeleteModalProps {
  opened: boolean;
  onClose: () => void;
  item: CatalogItem | null;
  onSuccess: () => void;
}

export default function CatalogDeleteModal({
  opened,
  onClose,
  item,
  onSuccess,
}: CatalogDeleteModalProps) {
  const [hardDelete, setHardDelete] = useState(false);
  const [loading, setLoading] = useState(false);

  // const handleDelete = async () => {
  //   if (!item) return;

  //   setLoading(true);
  //   try {
  //     await adminCatalogService.deleteCatalogItem(item.id, hardDelete);

  //     notifications.show({
  //       title: 'Success',
  //       message: hardDelete
  //         ? 'Catalog item permanently deleted'
  //         : 'Catalog item deactivated',
  //       color: 'green',
  //     });

  //     onSuccess();
  //     handleClose();
  //   } catch (error: unknown) {
  //     const errorMessage = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to delete catalog item';

  //     notifications.show({
  //       title: 'Error',
  //       message: errorMessage,
  //       color: 'red',
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleDelete = async () => {
    if (!item) return;

    setLoading(true);
    try {
      await adminCatalogService.remove(item.id, hardDelete);

      notifications.show({
        title: "Success",
        message: hardDelete
          ? "Catalog item permanently deleted"
          : "Catalog item deactivated",
        color: "green",
      });

      onSuccess();
      handleClose();
    } catch (error: unknown) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to delete catalog item";

      notifications.show({
        title: "Error",
        message: errorMessage,
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleClose = () => {
    setHardDelete(false);
    onClose();
  };

  if (!item) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Delete Catalog Item"
      centered
      className={styles.modal}
    >
      <Stack gap="md">
        <Text>Are you sure you want to delete this catalog item?</Text>

        <div className={styles.itemInfo}>
          <Text size="sm" c="dimmed">
            Part Number:
          </Text>
          <Text fw={600}>{item.partNumber}</Text>
          {item.partName && (
            <>
              <Text size="sm" c="dimmed">
                Part Name:
              </Text>
              <Text>{item.partName}</Text>
            </>
          )}
        </div>

        <Checkbox
          label="Permanent deletion (cannot be undone)"
          description="By default, items are deactivated and can be reactivated later"
          checked={hardDelete}
          onChange={(e) => setHardDelete(e.currentTarget.checked)}
        />

        {hardDelete && (
          <Alert
            icon={<MdWarning size={20} />}
            title="Warning"
            color="red"
            variant="light"
          >
            This action cannot be undone. The catalog item will be permanently
            removed from the database.
          </Alert>
        )}

        {!item.isActive && !hardDelete && (
          <Alert
            icon={<MdWarning size={20} />}
            title="Note"
            color="blue"
            variant="light"
          >
            This item is already inactive. Consider permanent deletion if you no
            longer need this record.
          </Alert>
        )}

        <Group justify="flex-end" mt="md">
          <Button variant="light" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button color="red" onClick={handleDelete} loading={loading}>
            {hardDelete ? "Delete Permanently" : "Deactivate"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
