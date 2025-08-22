import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

export default function HistoryScreen({ params }) {
  const { isSignedUp } = params;
  const history = params?.history ? JSON.parse(params.history) : [];

  if (!isSignedUp) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Search History</Text>
        <Text style={styles.noAccess}>Please sign up to view your history.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => router.push({ pathname: '/medicine-detail', params: { medicineName: item, isSignedUp } })}
    >
      <Text style={styles.historyText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Search History</Text>
      {history.length === 0 ? (
        <Text style={styles.noHistory}>No history available.</Text>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
          style={styles.list}
        />
      )}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, justifyContent: 'flex-start', alignItems: 'center' },
  header: { fontSize: 30, color: '#000', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  noHistory: { fontSize: 16, color: '#888', textAlign: 'center' },
  noAccess: { fontSize: 16, color: '#888', textAlign: 'center', marginBottom: 20 },
  list: { width: '100%' },
  historyItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#ccc', width: '100%' },
  historyText: { fontSize: 16, color: '#000' },
  backButton: { backgroundColor: '#003087', padding: 10, borderRadius: 5, marginTop: 20 },
  backText: { color: '#fff', fontSize: 16, textAlign: 'center' },
});