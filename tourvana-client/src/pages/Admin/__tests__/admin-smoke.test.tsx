import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import AdminDashboard from '../AdminDashboard';

vi.mock('src/lib/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { items: [] } }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

describe('AdminDashboard', () => {
  it('renders heading', () => {
    const { getByText } = render(<AdminDashboard />);
    expect(getByText('Admin Dashboard')).toBeTruthy();
  });
});

