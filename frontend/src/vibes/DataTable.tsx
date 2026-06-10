import React from "react";
import { COLORS } from "../constants/colors";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  width?: string | number;
  align?: "left" | "center" | "right";
};

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  emptyText?: string;
  rowKey?: (row: T, index: number) => string | number;
}

export function DataTable<T>({
  data,
  columns,
  emptyText = "No data found",
  rowKey,
}: DataTableProps<T>) {
  const tableContainerStyle: React.CSSProperties = {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${COLORS.secondary.s04}`,
    overflow: "hidden",
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const theadStyle: React.CSSProperties = {
    backgroundColor: COLORS.secondary.s02,
    borderBottom: `2px solid ${COLORS.secondary.s04}`,
  };

  const thStyle: React.CSSProperties = {
    padding: "16px 24px",
    fontWeight: 600,
    color: COLORS.primary.p09,
    textAlign: "left",
    fontSize: "14px",
  };

  const tbodyTrStyle: React.CSSProperties = {
    borderBottom: `1px solid ${COLORS.secondary.s03}`,
  };

  const tdStyle: React.CSSProperties = {
    padding: "16px 24px",
    color: COLORS.primary.p08,
    fontSize: "14px",
  };

  const emptyStyle: React.CSSProperties = {
    padding: "40px 24px",
    textAlign: "center",
    color: COLORS.primary.p07,
    fontSize: "16px",
  };

  if (!data.length) {
    return (
      <div style={tableContainerStyle}>
        <div style={emptyStyle}>{emptyText}</div>
      </div>
    );
  }

  return (
    <div style={tableContainerStyle}>
      <table style={tableStyle}>
        <thead style={theadStyle}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  ...thStyle,
                  textAlign: col.align || "left",
                  width: col.width,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.map((row, idx) => (
            <tr key={rowKey ? rowKey(row, idx) : idx} style={tbodyTrStyle}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    ...tdStyle,
                    textAlign: col.align || "left",
                  }}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
