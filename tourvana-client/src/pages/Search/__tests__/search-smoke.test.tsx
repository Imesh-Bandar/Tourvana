import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SearchPage from '../SearchPage';

vi.mock('src/lib/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { items: [] } }),
    post: vi.fn().mockResolvedValue({ data: {} }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

describe('SearchPage', () => {
  it('renders search UI', () => {
    const { getByText } = render(
      <BrowserRouter>
        <SearchPage />
      </BrowserRouter>
    );
    expect(getByText('Search')).toBeTruthy();
  });
});

