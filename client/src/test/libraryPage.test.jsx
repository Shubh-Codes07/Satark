import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { SCAM_TYPES } from '@shared/scamTypes';
import { filterScamTypes, getScamLibraryNeighbors } from '../lib/scamLibrary';
import Library from '../pages/Library';
import LibraryDetail from '../pages/LibraryDetail';
import * as AuthContextModule from '../context/AuthContext';

describe('scamLibrary helpers', () => {
  it('filters catalog by title and summary', () => {
    expect(filterScamTypes('')).toHaveLength(SCAM_TYPES.length);
    const upi = filterScamTypes('UPI');
    expect(upi.some((t) => t.slug === 'upi-refund-collect')).toBe(true);
    expect(filterScamTypes('nonexistent-xyz-123')).toHaveLength(0);
  });

  it('returns prev and next neighbors for valid slugs and nulls for unknown', () => {
    const first = getScamLibraryNeighbors(SCAM_TYPES[0].slug);
    expect(first.prev).toBeNull();
    expect(first.next?.slug).toBe(SCAM_TYPES[1].slug);

    const unknown = getScamLibraryNeighbors('unknown-slug');
    expect(unknown.item).toBeNull();
  });
});

describe('Scam Library Pages (/library & /library/:slug)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
    });
  });

  it('renders all 10 catalog entries and filters via debounced search', async () => {
    render(
      <MemoryRouter>
        <Library />
      </MemoryRouter>,
    );

    for (const item of SCAM_TYPES) {
      expect(screen.getByRole('heading', { level: 2, name: item.title })).toBeInTheDocument();
    }
    expect(screen.getByText(/Showing 10 scam patterns/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Search scams/i), { target: { value: 'Digital Arrest' } });
    await waitFor(() => {
      expect(screen.getByText(/Showing 1 scam pattern/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Search scams/i), { target: { value: 'zzzzz' } });
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /No matching scam patterns found/i })).toBeInTheDocument();
    });
  });

  it('renders detail page content, prev/next links, and 404 for unknown slug', () => {
    render(
      <MemoryRouter initialEntries={['/library/upi-refund-collect']}>
        <Routes>
          <Route path="/library/:slug" element={<LibraryDetail />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: /UPI Collect \/ Fake Refund Scam/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /How it works/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Example \(fictional\)/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Previous:/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next:/i })).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={['/library/does-not-exist']}>
        <Routes>
          <Route path="/library/:slug" element={<LibraryDetail />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: /Scam pattern not found/i })).toBeInTheDocument();
  });
});

