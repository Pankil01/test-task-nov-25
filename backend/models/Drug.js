import mongoose from 'mongoose';

const drugSchema = new mongoose.Schema({
  code: String,
  genericName: String,
  company: String,
  brandName: String,
  launchDate: Date
});

const Drug = mongoose.model('Drug', drugSchema);

export default Drug;

