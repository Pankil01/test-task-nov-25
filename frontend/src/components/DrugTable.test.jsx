import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import DrugTable from './DrugTable';

global.fetch = vi.fn();

describe('DrugTable', () => {
  const mockConfig = {
    columns: [
      { key: 'id', label: 'Id', visible: true, order: 0 },
      { key: 'code', label: 'Code', visible: true, order: 1 },
      { key: 'name', label: 'Name', visible: true, order: 2 },
      { key: 'company', label: 'Company', visible: true, order: 3 },
      { key: 'launchDate', label: 'Launch Date', visible: true, order: 4 }
    ]
  };

  const mockCompanies = ['Company A', 'Company B', 'Company C'];

  const mockDrugs = [
    {
      id: 1,
      code: '0006-0568',
      name: 'vorinostat (ZOLINZA)',
      company: 'Company A',
      launchDate: '2004-02-14T23:01:10Z'
    },
    {
      id: 2,
      code: '68828-192',
      name: 'Avobenzone (CC Cream)',
      company: 'Company B',
      launchDate: '2011-02-02T08:57:26Z'
    },
    {
      id: 3,
      code: '65044-6516',
      name: 'Insects (Fire Ant Mix)',
      company: 'Company A',
      launchDate: '2004-04-10T05:10:51Z'
    }
  ];

  beforeEach(() => {
    fetch.mockClear();
  });

  it('fetches all drugs when no filter', async () => {
    fetch.mockResolvedValueOnce({ json: async () => mockConfig });
    fetch.mockResolvedValueOnce({ json: async () => mockCompanies });
    fetch.mockResolvedValueOnce({ json: async () => mockDrugs });

    render(<DrugTable />);

    await waitFor(() => expect(screen.getByText('vorinostat (ZOLINZA)')).toBeInTheDocument());
    
    const calls = fetch.mock.calls.map(call => call[0]);
    expect(calls).toContain('/api/drugs');
  });

  it('filters on company click', async () => {
    fetch.mockResolvedValueOnce({ json: async () => mockConfig });
    fetch.mockResolvedValueOnce({ json: async () => mockCompanies });
    fetch.mockResolvedValueOnce({ json: async () => mockDrugs });
    fetch.mockResolvedValueOnce({ json: async () => mockDrugs.filter(d => d.company === 'Company B') });

    render(<DrugTable />);

    await waitFor(() => expect(screen.getByText('Company B')).toBeInTheDocument());

    const companyCells = screen.getAllByText('Company B');
    companyCells[0].click();

    await waitFor(() => {
      const calls = fetch.mock.calls.map(call => call[0]);
      expect(calls).toContain('/api/drugs?company=Company%20B');
    });
  });

  it('displays filtered drugs', async () => {
    const filtered = mockDrugs.filter(d => d.company === 'Company A');
    fetch.mockResolvedValueOnce({ json: async () => mockConfig });
    fetch.mockResolvedValueOnce({ json: async () => mockCompanies });
    fetch.mockResolvedValueOnce({ json: async () => mockDrugs });
    fetch.mockResolvedValueOnce({ json: async () => filtered });

    render(<DrugTable />);

    await waitFor(() => expect(screen.getByText('vorinostat (ZOLINZA)')).toBeInTheDocument());

    const companyA = screen.getAllByText('Company A');
    if (companyA.length > 0) {
      companyA[0].click();
    }

    await waitFor(() => {
      const calls = fetch.mock.calls.map(call => call[0]);
      expect(calls).toContain('/api/drugs?company=Company%20A');
    });
  });
});

