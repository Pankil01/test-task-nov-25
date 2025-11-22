import express from 'express';
import Drug from '../models/Drug.js';
import TableConfig from '../models/TableConfig.js';

const router = express.Router();

router.get('/config', async (req, res) => {
  const defaultColumns = [
    { key: 'id', label: 'Id', visible: true, order: 0 },
    { key: 'code', label: 'Code', visible: true, order: 1 },
    { key: 'name', label: 'Name', visible: true, order: 2 },
    { key: 'company', label: 'Company', visible: true, order: 3 },
    { key: 'launchDate', label: 'Launch Date', visible: true, order: 4 }
  ];

  const config = await TableConfig.findOne().sort({ createdAt: -1 });
  
  if (config?.columns?.length > 0) {
    res.json({ columns: config.columns });
  } else {
    res.json({ columns: defaultColumns });
  }
});

router.post('/config', async (req, res) => {
  const { columns } = req.body;
  
  await TableConfig.deleteMany({});
  const config = new TableConfig({ columns });
  await config.save();
  
  res.json({ columns: config.columns });
});

router.get('/companies', async (req, res) => {
  const companies = await Drug.distinct('company');
  res.json(companies.sort());
});

router.get('/', async (req, res) => {
  const { company } = req.query;
  const query = company ? { company } : {};

  const drugs = await Drug.find(query).sort({ launchDate: -1 }).limit(1000);

  const data = drugs.map((drug, i) => ({
    id: i + 1,
    code: drug.code,
    name: `${drug.genericName} (${drug.brandName})`,
    company: drug.company,
    launchDate: drug.launchDate
  }));

  res.json(data);
});

export default router;

