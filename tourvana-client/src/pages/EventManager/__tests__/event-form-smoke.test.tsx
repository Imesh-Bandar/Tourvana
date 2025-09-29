import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import EventsDashboard from '../../EventsDashboard';

describe('EventsDashboard', () => {
  it('renders list header', () => {
    const { getByText } = render(<EventsDashboard />);
    expect(getByText('My Events')).toBeTruthy();
  });
});

