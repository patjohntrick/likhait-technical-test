import React, { useState, useEffect } from "react";
import { COLORS } from "../constants/colors";
import {
  Modal,
  Button,
  TextField,
  DataTable,
  type Column,
  appToaster,
} from "../vibes";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/api";
import { CategoryForm } from "../components/CategoryForm";

interface Category {
  id: number;
  name: string;
}

export default function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (category?: Category) => {
    setEditingCategory(category || null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleSaveCategory = async (name: string) => {
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, name);
        appToaster.success({
          message: "Category updated successfully!",
          title: "Updated",
        });
      } else {
        await createCategory(name);
        appToaster.success({
          message: "Category created successfully!",
          title: "Created",
        });
      }

      await loadCategories();
      closeModal();
    } catch (err) {
      console.error("Failed to save category:", err);
      appToaster.error({
        message: err instanceof Error ? err.message : "Failed to save category",
        title: "Error",
      });
    }
  };

  const confirmDelete = async () => {
    if (!deletingCategory) return;

    try {
      await deleteCategory(deletingCategory.id);
      setIsDeleteModalOpen(false);
      setDeletingCategory(null);
      await loadCategories();
      appToaster.success({
        message: "Category deleted successfully!",
        title: "Deleted",
      });
    } catch (err) {
      console.error("Failed to delete category:", err);
      appToaster.error({
        message: "Failed to delete category",
        title: "Error",
      });
    }
  };

  /* ================= STYLES ================= */

  const pageStyle: React.CSSProperties = {
    padding: "48px 64px",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "32px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "40px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
    margin: 0,
  };

  const loadingStyle: React.CSSProperties = {
    padding: "48px",
    textAlign: "center",
    color: COLORS.secondary.s08,
  };

  /* ================= RENDER ================= */

  return (
    <div style={pageStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <h1 style={titleStyle}>Categories</h1>

        <Button variant="primary" onClick={() => openModal()}>
          Add Category
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div style={loadingStyle}>Loading...</div>
      ) : (
        <DataTable<Category>
          data={categories}
          emptyText="No categories yet. Add your first category."
          rowKey={(cat) => cat.id}
          columns={[
            {
              key: "name",
              header: "Name",
              render: (cat) => cat.name,
            },
            {
              key: "actions",
              header: "Actions",
              align: "center",
              width: "160px",
              render: (cat) => (
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "center",
                  }}
                >
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => openModal(cat)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => {
                      setDeletingCategory(cat);
                      setIsDeleteModalOpen(true);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* ================= EDIT/CREATE MODAL ================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingCategory ? "Edit Category" : "Add Category"}
      >
        <CategoryForm
          initialData={editingCategory?.name}
          onSubmit={handleSaveCategory}
          onCancel={closeModal}
          submitLabel={editingCategory ? "Update Category" : "Create Category"}
        />
      </Modal>

      {/* ================= DELETE MODAL (NEW) ================= */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingCategory(null);
        }}
        title="Delete Category"
      >
        <div style={{ padding: "1rem 0" }}>
          <p style={{ marginBottom: "1.5rem", color: COLORS.text.primary }}>
            Are you sure you want to delete this category?
          </p>

          {deletingCategory && (
            <p style={{ marginBottom: "1.5rem", color: COLORS.text.secondary }}>
              <strong>{deletingCategory.name}</strong>
            </p>
          )}

          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="secondary"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeletingCategory(null);
              }}
            >
              Cancel
            </Button>

            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
