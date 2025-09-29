import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import EventsDashboard from '../EventsDashboard';

vi.mock('src/lib/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { items: [] } }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

describe('EventsDashboard', () => {
  it('renders list header', () => {
    const { getByText } = render(<EventsDashboard />);
    expect(getByText('My Events')).toBeTruthy();
  });
});

