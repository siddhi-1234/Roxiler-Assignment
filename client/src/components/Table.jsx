export default function Table({ columns, rows, sort, onSort }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const sortable = c.sortable !== false && onSort;
              return (
                <th key={c.key} className={sortable ? 'sortable' : ''} onClick={() => sortable && onSort(c.key)}>
                  {c.label}{sort?.by === c.key && (sort.order === 'asc' ? ' ▲' : ' ▼')}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((r) => (
            <tr key={r.id}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>
          )) : <tr><td colSpan={columns.length} className="muted">No records found</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
