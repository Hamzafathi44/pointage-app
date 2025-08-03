import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import TimeTrackingApp from './src/TimeTrackingApp';

export default function App() {
  return (
    <View style={styles.container}>
      <TimeTrackingApp />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});
