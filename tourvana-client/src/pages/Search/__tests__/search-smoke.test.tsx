import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SearchPage from '../../SearchPage';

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

