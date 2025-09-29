import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import AdminDashboard from '../../AdminDashboard';

describe('AdminDashboard', () => {
  it('renders heading', () => {
    const { getByText } = render(<AdminDashboard />);
    expect(getByText('Admin Dashboard')).toBeTruthy();
  });
});

