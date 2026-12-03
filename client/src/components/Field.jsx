/**
 * Form field wrapper that pairs a label, input control, and optional error message.
 *
 * @param {object} props
 * @param {string} props.label - Text displayed above the input control.
 * @param {string} [props.error] - Validation error message shown below the control when truthy.
 * @param {import('react').ReactNode} props.children - Form control element(s) wrapped by the label.
 */
export default function Field({ label, error, children }) {
  return (
    // Wrap the control in <label> so clicking the label text focuses the input
    <label className="field">
      <span>{label}</span>
      {children}
      {/* Render validation feedback only when an error string is present */}
      {error && <small className="error">{error}</small>}
    </label>
  );
}
