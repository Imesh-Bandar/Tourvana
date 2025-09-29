import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import LoginPage from '../pages/Auth/LoginPage';

describe('LoginPage', () => {
  it('renders', () => {
    const { getByText } = render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );
    expect(getByText('Login')).toBeTruthy();
  });
});

