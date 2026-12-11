import { FormField, Select, TextInput } from '../forms';

import styles from './checkout.module.css';

/**
 * Renders a list of field definitions (`services/checkout` CONTACT_FIELDS / ADDRESS_FIELDS) as
 * labelled controls with autocomplete and input modes. Reused by checkout and the account area.
 */
export default function FormFields({ fields, form, columns = 2 }) {
  const { values, errors, setValue, fieldId } = form;
  return (
    <div className={styles.fieldGrid} data-columns={columns}>
      {fields.map((field) => (
        <FormField
          key={field.name}
          id={fieldId(field.name)}
          label={field.label}
          helper={field.helper}
          error={errors[field.name]}
          required={!field.optional && !field.readOnly}
          optional={field.optional}
          className={field.wide ? styles.wide : ''}
        >
          {field.kind === 'select' ? (
            <Select
              name={field.name}
              autoComplete={field.autoComplete}
              value={values[field.name] ?? ''}
              placeholder={
                field.options.length > 1 ? `Select ${field.label.toLowerCase()}` : undefined
              }
              options={field.options}
              onChange={(event) => setValue(field.name, event.target.value)}
            />
          ) : (
            <TextInput
              name={field.name}
              type={field.type ?? 'text'}
              autoComplete={field.autoComplete}
              inputMode={field.inputMode}
              maxLength={field.maxLength}
              readOnly={field.readOnly || undefined}
              value={values[field.name] ?? ''}
              onChange={(event) => setValue(field.name, event.target.value)}
              spellCheck={field.type === 'email' ? false : undefined}
            />
          )}
        </FormField>
      ))}
    </div>
  );
}
