import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Alert, StyleSheet, TouchableOpacity, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import { router } from 'expo-router';

export default function HistoryScreen() {
  const { isSignedUp } = useLocalSearchParams();
  const [medicines, setMedicines] = useState([]);

  const loadMedicines = useCallback(async () => {
    if (!isSignedUp || isSignedUp === 'false') {
      Alert.alert('Error', 'First sign up, then you can view the history.');
      return;
    }
    try {
      const savedMedicines = await AsyncStorage.getItem('savedMedicines');
      if (savedMedicines) {
        setMedicines(JSON.parse(savedMedicines));
      } else {
        setMedicines([]);
      }
    } catch (e) {
      console.warn('History: Error loading medicines:', e);
    }
  }, [isSignedUp]);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.box}
      onPress={() => router.push({ pathname: '/medicine-detail', params: { medicineName: item.medicineName } })}
    >
      <Text style={styles.itemText}>{item.medicineName}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Medicine History</Text>
      {isSignedUp && isSignedUp !== 'false' ? (
        medicines.length > 0 ? (
          <>
            <FlatList
              data={medicines}
              renderItem={renderItem}
              keyExtractor={(item) => item.medicineName}
              contentContainerStyle={styles.list}
            />
            <Button title="Refresh" onPress={loadMedicines} color="#202967" />
          </>
        ) : (
          <Text style={styles.text}>No history available.</Text>
        )
      ) : (
        <Text style={styles.text}>Please sign up to view your history.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 20, color: '#000', fontWeight: 'bold', marginBottom: 20 },
  text: { fontSize: 16, color: '#000', textAlign: 'center' },
  list: { paddingBottom: 20 },
  box: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  itemText: { fontSize: 16, color: '#000' },
});