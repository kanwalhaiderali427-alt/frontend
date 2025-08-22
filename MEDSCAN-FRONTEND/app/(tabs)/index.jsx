import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';

// Attempt to import OCR and Tesseract utilities
let performOcr, initializeTesseract;
try {
  ({ performOcr } = require('../utils/ocrUtils.js'));
  ({ initializeTesseract } = require('../utils/tesseractSetup.js'));
  console.log('OCR and Tesseract utilities imported:', { performOcr, initializeTesseract });
} catch (e) {
  console.error('Import error:', e.message);
}

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState(null);
  const [isSignedUp, setIsSignedUp] = useState(false); // Simulate authentication state
  const cameraRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (initializeTesseract) {
      initializeTesseract();
      console.log('Tesseract initialized');
    }
    const requestPermission = async () => {
      if (typeof Platform.OS !== 'undefined' && Platform.OS === 'web') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasPermission(true);
          if (videoRef.current) videoRef.current.srcObject = stream;
          console.log('Web permissions granted');
        } catch (e) {
          console.error('Web permission error:', e);
          setError('Camera access denied. Allow in browser.');
          setHasPermission(false);
          Alert.alert('Permission Needed', 'Enable camera access in your browser.');
        }
      } else {
        const { status: cameraStatus } = await Camera.requestCameraPermissionsAsync();
        const { status: galleryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        console.log('Permissions - Camera:', cameraStatus, 'Gallery:', galleryStatus);
        if (cameraStatus === 'granted' && galleryStatus === 'granted') {
          setHasPermission(true);
        } else {
          setError('Camera/gallery permissions denied.');
          setHasPermission(false);
          Alert.alert('Permission Needed', 'Enable camera and gallery in settings.', [
            { text: 'Open Settings', onPress: () => Camera.openSettings() },
            { text: 'Cancel', style: 'cancel' },
          ]);
        }
      }
    };
    requestPermission();
  }, []);

  const handleSearch = () => {
    if (search.trim()) {
      router.push({ pathname: '/medicine-detail', params: { medicineName: search.trim(), isSignedUp } });
    } else {
      setError('Enter a medicine name.');
    }
  };

  const handleOcrScan = async (source = 'camera') => {
    if (!hasPermission) {
      setError('Permissions required.');
      return;
    }
    if (!performOcr) {
      setError('OCR not available.');
      return;
    }
    setLoading(true);
    try {
      let imageData;
      if (source === 'gallery') {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
          base64: true,
        });
        if (!result.canceled && result.assets && result.assets[0].base64) {
          imageData = `data:image/jpeg;base64,${result.assets[0].base64}`;
        } else {
          throw new Error('Image selection failed.');
        }
      } else if (typeof Platform.OS !== 'undefined' && Platform.OS === 'web' && videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth || 640;
        canvas.height = videoRef.current.videoHeight || 480;
        const context = canvas.getContext('2d');
        if (context && videoRef.current.videoWidth) {
          context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          imageData = canvas.toDataURL('image/jpeg', 0.8);
        } else {
          throw new Error('Video not ready.');
        }
      } else if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8, base64: true });
        imageData = `data:image/jpeg;base64,${photo.base64}`;
      }
      if (!imageData) throw new Error('No image data.');
      const text = await performOcr(imageData);
      if (text) {
        router.push({ pathname: '/medicine-detail', params: { medicineName: text.trim(), isSignedUp } });
      } else {
        setError('No text detected.');
      }
    } catch (e) {
      console.error('OCR error:', e);
      setError(`Failed: ${e.message}`);
    } finally {
      setLoading(false);
      if (typeof Platform.OS !== 'undefined' && Platform.OS === 'web' && videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    }
  };

  const showScanOptions = () => {
    console.log('showScanOptions called, hasPermission:', hasPermission);
    if (!hasPermission) {
      setError('Permissions not granted.');
      return;
    }
    Alert.alert('Scan Method', 'Choose scan option:', [
      { text: 'Camera', onPress: () => handleOcrScan('camera') },
      { text: 'Gallery', onPress: () => handleOcrScan('gallery') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const goToHistory = () => {
    router.push({ pathname: '/history', params: { isSignedUp } });
  };

  const toggleSignUp = () => {
    setIsSignedUp(!isSignedUp);
    if (!isSignedUp) {
      Alert.alert('Signed Up', 'You are now signed up!');
    } else {
      Alert.alert('Signed Out', 'You are now signed out!');
    }
  };

  if (hasPermission === null) return <View style={styles.container}><Text>Loading...</Text></View>;
  if (hasPermission === false || error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error || 'No access.'}</Text>
        {typeof Platform.OS !== 'undefined' && Platform.OS !== 'web' && (
          <TouchableOpacity style={styles.retryButton} onPress={() => {
            Camera.requestCameraPermissionsAsync().then(({ status }) => setHasPermission(status === 'granted'));
            ImagePicker.requestMediaLibraryPermissionsAsync();
          }}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Search Medicine</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter medicine name"
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          editable={!loading}
        />
        <TouchableOpacity style={styles.iconButton} onPress={handleSearch} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Feather name="search" size={24} color="#fff" />}
        </TouchableOpacity>
      </View>
      <View style={styles.iconRow}>
        {typeof Platform.OS !== 'undefined' && Platform.OS === 'web' ? (
          videoRef.current ? <video ref={videoRef} style={{ display: 'none' }} autoPlay playsInline /> : null
        ) : (
          cameraRef.current ? <Camera ref={cameraRef} style={styles.cameraPreview} /> : null
        )}
        <TouchableOpacity
          style={styles.cameraIcon}
          onPress={showScanOptions}
          disabled={loading || !hasPermission}
          onPressIn={() => console.log('Button pressed in')}
          onPressOut={() => console.log('Button pressed out')}
        >
          {loading ? <ActivityIndicator color="#030303ff" /> : <Feather name="camera" size={60} color="#030303ff" />}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.historyIcon}
          onPress={goToHistory}
          disabled={loading}
        >
          <Feather name="clock" size={60} color="#030303ff" />
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.signUpButton} onPress={toggleSignUp}>
        <Text style={styles.signUpText}>{isSignedUp ? 'Sign Out' : 'Sign Up'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, justifyContent: 'flex-start', alignItems: 'center' },
  header: { fontSize: 30, color: '#000', fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, width: '100%' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, fontSize: 16, color: '#000', marginRight: 10 },
  iconButton: { backgroundColor: '#003087', padding: 10, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  iconRow: { flexDirection: 'row', justifyContent: 'center', width: '100%', marginTop: 20 },
  cameraIcon: { backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center', width: 100, height: 100, marginRight: 20 },
  historyIcon: { backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center', width: 100, height: 100 },
  cameraPreview: { width: 0, height: 0 },
  error: { fontSize: 16, color: 'red', textAlign: 'center', marginBottom: 10 },
  retryButton: { backgroundColor: '#003087', padding: 10, borderRadius: 5 },
  retryText: { color: '#fff', fontSize: 16, textAlign: 'center' },
  signUpButton: { backgroundColor: '#003087', padding: 10, borderRadius: 5, marginTop: 20 },
  signUpText: { color: '#fff', fontSize: 16, textAlign: 'center' },
});