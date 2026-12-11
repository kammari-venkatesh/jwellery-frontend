import styles from './PageHeader.module.css';

/** Consistent operational page header (eyebrow, h1 title, supporting copy, and right actions). */
export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className={styles.header}>
      <div className={styles.copy}>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h1 className={styles.title}>{title}</h1>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}
