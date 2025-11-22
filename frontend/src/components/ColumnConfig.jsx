import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  Box,
  IconButton,
  List,
  ListItem,
  Typography
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

function ColumnConfig({ open, onClose, columns, onSave }) {
  const [localColumns, setLocalColumns] = useState([]);

  useEffect(() => {
    if (open && columns?.length > 0) {
      const cols = columns.map((col, i) => ({
        key: col.key,
        label: col.label,
        visible: col.visible !== false,
        order: col.order ?? i
      })).sort((a, b) => (a.order || 0) - (b.order || 0));
      setLocalColumns(cols);
    } else if (open) {
      setLocalColumns([]);
    }
  }, [columns, open]);

  const handleToggle = (index) => {
    const updated = [...localColumns];
    updated[index].visible = !updated[index].visible;
    setLocalColumns(updated);
  };

  const handleMove = (index, direction) => {
    const updated = [...localColumns];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < updated.length) {
      [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
      updated.forEach((col, i) => {
        col.order = i;
      });
      setLocalColumns(updated);
    }
  };

  const handleSave = async () => {
    await onSave(localColumns);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Configure Table Columns</DialogTitle>
      <DialogContent>
        {localColumns.length === 0 ? (
          <Typography>No columns available</Typography>
        ) : (
          <>
            <List>
              {localColumns.map((col, index) => (
                <ListItem key={col.key || index}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 1 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={col.visible !== false}
                          onChange={() => handleToggle(index)}
                        />
                      }
                      label={col.label || col.key}
                    />
                    <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 0.5 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleMove(index, 'up')}
                        disabled={index === 0}
                      >
                        <ArrowUpwardIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleMove(index, 'down')}
                        disabled={index === localColumns.length - 1}
                      >
                        <ArrowDownwardIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </ListItem>
              ))}
            </List>
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
              Visible: {localColumns.filter(c => c.visible !== false).length} of {localColumns.length}
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={localColumns.length === 0}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ColumnConfig;

