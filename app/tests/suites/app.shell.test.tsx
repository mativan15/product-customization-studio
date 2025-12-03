/**
 * Requirement 44 — App composes provider + studio (behavioral smoke).
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, expect, it } from 'vitest';

describe('App', () => {
  it('req-44: full app mounts and layer interactions work (ConfiguratorProvider present via App)', async () => {
    const { default: App } = await import('@impl/App');
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add color' }));
    await waitFor(() => {
      expect(document.querySelector('input[type="color"]')).toBeTruthy();
    });
  });
});
