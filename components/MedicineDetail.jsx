import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';

const MedicineDetail = ({ medicineName }) => {
  const handleSave = async () => {
    const user = await AsyncStorage.getItem('user');
    if (!user) {
      Alert.alert('Error', 'First sign up, then you can save the medicine detail.');
      return;
    }
    let savedMedicines = await AsyncStorage.getItem('savedMedicines');
    savedMedicines = savedMedicines ? JSON.parse(savedMedicines) : [];
    if (!savedMedicines.find(m => m.medicineName === medicineName)) {
      savedMedicines.push({ medicineName, details: 'Company: Example Pharma\nFormula: Sample Formula' });
      await AsyncStorage.setItem('savedMedicines', JSON.stringify(savedMedicines));
      Alert.alert('Success', 'Medicine details saved!');
    } else {
      Alert.alert('Info', 'Medicine already saved!');
    }
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(`${medicineName}\nCompany: Example Pharma\nFormula: Sample Formula`);
    Alert.alert('Success', 'Medicine details copied to clipboard!');
  };

  const handleDelete = async () => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this medicine?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            let savedMedicines = await AsyncStorage.getItem('savedMedicines');
            savedMedicines = savedMedicines ? JSON.parse(savedMedicines) : [];
            const updatedMedicines = savedMedicines.filter(m => m.medicineName !== medicineName);
            await AsyncStorage.setItem('savedMedicines', JSON.stringify(updatedMedicines));
            Alert.alert('Success', 'Medicine deleted!');
            router.back(); // Navigates back to History, triggering re-render
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{medicineName}</Text>
      <Text style={styles.detail}>Company Name: Example Pharma</Text>
      <Text style={styles.detail}>Medicine Formula: Sample Formula</Text>
      <Text style={styles.detail}>Instructions: Take one tablet daily.</Text>
      <Text style={styles.detail}>Side Effects: Nausea, dizziness.</Text>
      <Text style={styles.detail}>Manufacturing Details: Made in USA, 2025</Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={handleCopy}>
          <Feather name="copy" size={24} color="#fff" />
        </TouchableOpacity>
        
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 20, color: '#000', fontWeight: 'bold', marginBottom: 10 },
  detail: { fontSize: 16, color: '#000', marginBottom: 5 },
  buttonContainer: { flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' },
  button: {
    backgroundColor: '#202967',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  iconButton: {
    backgroundColor: '#202967',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  buttonText: { color: '#fff', fontSize: 16 },
});

export default MedicineDetail;