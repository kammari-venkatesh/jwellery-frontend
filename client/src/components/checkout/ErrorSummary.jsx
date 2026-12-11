import styles from './checkout.module.css';

/**
 * Error summary above a form after a failed submit: a count and a link to each invalid field
 * (activating a link focuses that field). Each field also shows its own inline message.
 */
export default function ErrorSummary({ errors, fields, fieldId, title = 'Please check the form' }) {
  const items = fields.filter((field) => errors[field.name]);
  if (!items.length) return null;
  return (
    <div className={styles.errorSummary} data-testid="error-summary">
      <h3 className={styles.errorSummaryTitle}>
        {title}: {items.length} {items.length === 1 ? 'field needs' : 'fields need'} attention
      </h3>
      <ul>
        {items.map((field) => (
          <li key={field.name}>
            <a
              href={`#${fieldId(field.name)}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(fieldId(field.name))?.focus();
              }}
            >
              {field.label}: {errors[field.name]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
