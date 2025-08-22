import React from 'react';
import MedicineDetail from '../components/MedicineDetail';
import { useLocalSearchParams } from 'expo-router';

export default function MedicineDetailScreen() {
  const { medicineName } = useLocalSearchParams();
  return <MedicineDetail medicineName={medicineName} />;
}