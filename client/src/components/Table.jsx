
export default function Table({ columns, rows, sort, onSort }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              // Columns are sortable by default when an onSort handler is provided unless sortable is explicitly false
              const sortable = c.sortable !== false && onSort;
              return (
                <th key={c.key} className={sortable ? 'sortable' : ''} onClick={() => sortable && onSort(c.key)}>
                  {/* Show ascending/descending arrow on the currently sorted column */}
                  {c.label}{sort?.by === c.key && (sort.order === 'asc' ? ' ▲' : ' ▼')}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((r) => (
            // Use custom cell renderer if provided, otherwise fall back to the row property matching c.key
            <tr key={r.id}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>
          )) : (
            // Span across all columns for the empty-state message
            <tr><td colSpan={columns.length} className="muted">No records found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
