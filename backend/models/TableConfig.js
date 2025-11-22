import mongoose from 'mongoose';

const tableConfigSchema = new mongoose.Schema({
  columns: [{
    key: String,
    label: String,
    visible: Boolean,
    order: Number
  }]
}, {
  timestamps: true
});

const TableConfig = mongoose.model('TableConfig', tableConfigSchema);

export default TableConfig;

