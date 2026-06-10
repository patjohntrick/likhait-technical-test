import React, { useState, useEffect } from "react";
import {
  getExpenses,
  createExpense,
  deleteExpense,
  updateExpense,
} from "../services/api";
import { Expense, ExpenseFormData } from "../types";
import YearNavigation from "../components/YearNavigation";
import { MonthNavigation } from "../components/MonthNavigation";
import CategoryBreakdown from "../components/CategoryBreakdown";
import { Modal, Button, DataTable, type Column, appToaster } from "../vibes";
import { ExpenseForm } from "../components/ExpenseForm";
import { COLORS } from "../constants/colors";
import { formatCurrency, formatDate } from "../utils/expenseUtils";
import { getCategoryEmoji } from "../constants/categoryEmojis";

const HistoryPage: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // EDIT STATE
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // DELETE STATE
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // DATE FILTERS
  const getInitialYearMonth = () => {
    const params = new URLSearchParams(window.location.search);
    const currentDate = new Date();

    return {
      year: params.get("year")
        ? parseInt(params.get("year")!)
        : currentDate.getFullYear(),
      month: params.get("month")
        ? parseInt(params.get("month")!)
        : currentDate.getMonth() + 1,
    };
  };

  const initial = getInitialYearMonth();
  const [selectedYear, setSelectedYear] = useState(initial.year);
  const [selectedMonth, setSelectedMonth] = useState(initial.month);

  const updateURL = (year: number, month: number) => {
    const params = new URLSearchParams();
    params.set("year", year.toString());
    params.set("month", month.toString());
    window.history.pushState({}, "", `${window.location.pathname}?${params}`);
  };

  useEffect(() => {
    updateURL(selectedYear, selectedMonth);
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [selectedYear, selectedMonth]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const data = await getExpenses(selectedYear, selectedMonth);
      setExpenses(data);
    } finally {
      setLoading(false);
    }
  };

  /* ================= CRUD HANDLERS ================= */

  const handleAddExpense = async (data: ExpenseFormData) => {
    await createExpense(data);
    setIsModalOpen(false);
    fetchExpenses();
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (data: ExpenseFormData) => {
    if (!editingExpense) return;

    await updateExpense(editingExpense.id, data);
    setIsEditModalOpen(false);
    setEditingExpense(null);
    fetchExpenses();
  };

  const handleDelete = (expense: Expense) => {
    setDeletingExpense(expense);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingExpense) return;

    try {
      await deleteExpense(deletingExpense.id);
      setIsDeleteModalOpen(false);
      setDeletingExpense(null);
      fetchExpenses();
      appToaster.success({
        message: "Expense deleted successfully!",
        title: "Deleted",
      });
    } catch (err) {
      console.error("Failed to delete expense:", err);
      appToaster.error({
        message: "Failed to delete expense",
        title: "Error",
      });
    }
  };

  /* ================= CATEGORY BREAKDOWN ================= */

  const categoryData = expenses.reduce(
    (acc, expense) => {
      const category = expense.category || "Uncategorized";

      if (!acc[category]) {
        acc[category] = { category, amount: 0, count: 0 };
      }

      acc[category].amount += Number(expense.amount);
      acc[category].count += 1;

      return acc;
    },
    {} as Record<string, { category: string; amount: number; count: number }>,
  );

  const categories = Object.values(categoryData).sort(
    (a, b) => b.amount - a.amount,
  );

  const total = categories.reduce((sum, c) => sum + c.amount, 0);
  const totalCount = categories.reduce((sum, c) => sum + c.count, 0);

  /* ================= DATA TABLE ================= */

  const columns: Column<Expense>[] = [
    {
      key: "date",
      header: "Date",
      render: (row) => formatDate(new Date(row.date)),
    },
    {
      key: "description",
      header: "Description",
      render: (row) => row.description,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>{getCategoryEmoji(row.category)}</span>
          <span>{row.category}</span>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span style={{ fontWeight: 600 }}>{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      width: 180,
      render: (row) => (
        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
          <Button
            size="small"
            variant="secondary"
            onClick={() => handleEdit(row)}
          >
            Edit
          </Button>

          <Button
            size="small"
            variant="danger"
            onClick={() => handleDelete(row)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  /* ================= STYLES ================= */

  const pageStyle: React.CSSProperties = {
    padding: "48px 64px",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const leftHeaderStyle: React.CSSProperties = {
    display: "flex",
    gap: "24px",
    alignItems: "center",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "40px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
  };

  const loadingStyle: React.CSSProperties = {
    padding: "48px",
    textAlign: "center",
    color: COLORS.secondary.s08,
  };

  /* ================= RENDER ================= */

  return (
    <div style={pageStyle}>
      {/* HEADER */}
      <div style={headerStyle}>
        <div style={leftHeaderStyle}>
          <h1 style={titleStyle}>Expense History</h1>

          <YearNavigation
            currentYear={selectedYear}
            onYearChange={(y) => {
              setSelectedYear(y);
              updateURL(y, selectedMonth);
            }}
          />
        </div>

        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          Add Expense
        </Button>
      </div>

      <MonthNavigation
        currentMonth={selectedMonth}
        currentYear={selectedYear}
        onMonthChange={(m) => {
          setSelectedMonth(m);
          updateURL(selectedYear, m);
        }}
      />

      {/* CONTENT */}
      {loading ? (
        <div style={loadingStyle}>Loading...</div>
      ) : (
        <>
          <CategoryBreakdown
            categories={categories}
            total={total}
            totalCount={totalCount}
          />

          <div style={{ marginTop: 32 }}>
            <DataTable<Expense>
              data={expenses}
              columns={columns}
              rowKey={(row) => row.id}
              emptyText="No expenses found"
            />
          </div>
        </>
      )}

      {/* ================= ADD MODAL ================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Expense"
      >
        <ExpenseForm
          onSubmit={handleAddExpense}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* ================= EDIT MODAL ================= */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingExpense(null);
        }}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            initialData={{
              amount: editingExpense.amount.toString(),
              description: editingExpense.description,
              category: editingExpense.category,
              date: formatDate(new Date(editingExpense.date)),
            }}
            onSubmit={handleUpdate}
            onCancel={() => {
              setIsEditModalOpen(false);
              setEditingExpense(null);
            }}
            submitLabel="Update Expense"
          />
        )}
      </Modal>

      {/* ================= DELETE MODAL ================= */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingExpense(null);
        }}
        title="Delete Expense"
      >
        <div style={{ padding: "1rem 0" }}>
          <p>Are you sure you want to delete this expense?</p>

          {deletingExpense && (
            <p>
              <strong>{deletingExpense.description}</strong> —{" "}
              {formatCurrency(deletingExpense.amount)}
            </p>
          )}

          <div
            style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}
          >
            <Button
              variant="secondary"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeletingExpense(null);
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
};

export default HistoryPage;
