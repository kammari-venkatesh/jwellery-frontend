import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import {
  Checkbox,
  FormField,
  PasswordInput,
  RadioGroup,
  SearchInput,
  TextInput,
} from '../components/forms';

describe('FormField', () => {
  it('associates label, helper and error with the control', () => {
    render(
      <FormField label="Email" helper="We never share it." error="Enter a valid email." required>
        <TextInput type="email" />
      </FormField>,
    );
    const input = screen.getByLabelText(/email/i);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never share it. Enter a valid email.');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email.');
  });

  it('shows success as a status message, not an error', () => {
    render(
      <FormField label="PIN code" success="Delivery available.">
        <TextInput />
      </FormField>,
    );
    expect(screen.getByLabelText('PIN code')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('status')).toHaveTextContent('Delivery available.');
  });

  it('disabled controls are not editable', () => {
    render(
      <FormField label="Country">
        <TextInput disabled defaultValue="India" />
      </FormField>,
    );
    expect(screen.getByLabelText('Country')).toBeDisabled();
  });
});

describe('PasswordInput', () => {
  it('toggles visibility with a labelled pressed button', async () => {
    render(
      <FormField label="Password">
        <PasswordInput />
      </FormField>,
    );
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('SearchInput', () => {
  function Harness() {
    const [value, setValue] = useState('ring');
    return (
      <SearchInput
        label="Search jewellery"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onClear={() => setValue('')}
      />
    );
  }

  it('clears with a labelled button', async () => {
    render(<Harness />);
    expect(screen.getByRole('searchbox', { name: 'Search jewellery' })).toHaveValue('ring');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });
});

describe('Checkbox and RadioGroup', () => {
  it('checkbox is a native, labelled checkbox', async () => {
    render(<Checkbox label="Gift wrap" />);
    const box = screen.getByRole('checkbox', { name: 'Gift wrap' });
    await userEvent.click(box);
    expect(box).toBeChecked();
  });

  it('radio group uses a fieldset legend and reports changes', async () => {
    function Harness() {
      const [value, setValue] = useState('email');
      return (
        <RadioGroup
          legend="Preferred contact"
          name="c"
          value={value}
          onChange={setValue}
          options={[
            { value: 'email', label: 'Email' },
            { value: 'phone', label: 'Phone' },
            { value: 'post', label: 'Post', disabled: true },
          ]}
        />
      );
    }
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Preferred contact' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Phone' }));
    expect(screen.getByRole('radio', { name: 'Phone' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Post' })).toBeDisabled();
  });
});
