import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Typography,
  IconButton
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import ColumnConfig from './ColumnConfig';

function DrugTable() {
  const [drugs, setDrugs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState(false);

  useEffect(() => {
    fetchConfig();
    fetchCompanies();
  }, []);

  useEffect(() => {
    fetchDrugs();
  }, [selectedCompany]);

  const fetchConfig = async () => {
    const res = await fetch('/api/drugs/config');
    const data = await res.json();
    if (data.columns) {
      setColumns(data.columns.map((col, i) => ({
        key: col.key,
        label: col.label,
        visible: col.visible !== false,
        order: col.order ?? i
      })));
    }
  };

  const fetchCompanies = async () => {
    const res = await fetch('/api/drugs/companies');
    const data = await res.json();
    if (Array.isArray(data)) {
      setCompanies(data);
    } else {
      setCompanies([]);
    }
  };

  const fetchDrugs = async () => {
    setLoading(true);
    let url = '/api/drugs';
    if (selectedCompany) {
      url += `?company=${encodeURIComponent(selectedCompany)}`;
    }
    const res = await fetch(url);
    const data = await res.json();
    setDrugs(data);
    setLoading(false);
  };

  const handleCompanyClick = (company) => {
    setSelectedCompany(company);
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString(navigator.language, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const handleSaveConfig = async (updatedColumns) => {
    const res = await fetch('/api/drugs/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columns: updatedColumns })
    });
    const data = await res.json();
    setColumns(data.columns.map((col, i) => ({
      key: col.key,
      label: col.label,
      visible: col.visible !== false,
      order: col.order ?? i
    })));
  };

  const visibleColumns = columns.filter(col => col.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">
          Drug Info
        </Typography>
        <IconButton onClick={() => setConfigOpen(true)}>
          <SettingsIcon />
        </IconButton>
      </Box>

      <FormControl sx={{ minWidth: 250, mb: 3 }}>
        <InputLabel>Filter by Company</InputLabel>
        <Select
          value={selectedCompany}
          onChange={(e) => setSelectedCompany(e.target.value)}
        >
          <MenuItem value="">All</MenuItem>
          {companies.map((comp) => (
            <MenuItem key={comp} value={comp}>{comp}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {visibleColumns.map((col) => (
                <TableCell key={col.key}>{col.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} align="center">Loading...</TableCell>
              </TableRow>
            )}
            {!loading && drugs.length === 0 && (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} align="center">No data</TableCell>
              </TableRow>
            )}
            {!loading && drugs.map((drug) => (
              <TableRow key={drug.id}>
                {visibleColumns.map((col) => {
                  const value = col.key === 'launchDate' ? formatDate(drug[col.key]) : drug[col.key];
                  const isCompany = col.key === 'company';

                  return (
                    <TableCell
                      key={col.key}
                      onClick={isCompany ? () => handleCompanyClick(drug.company) : undefined}
                      sx={isCompany ? { cursor: 'pointer', color: 'primary.main', '&:hover': { textDecoration: 'underline' } } : {}}
                    >
                      {value}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ColumnConfig
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        columns={columns.sort((a, b) => (a.order || 0) - (b.order || 0))}
        onSave={handleSaveConfig}
      />
    </Box>
  );
}

export default DrugTable;

