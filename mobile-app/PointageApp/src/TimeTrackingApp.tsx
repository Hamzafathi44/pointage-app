import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Platform,
} from 'react-native';

// Types for our data
interface TimeEntry {
  id: string;
  checkInTime: Date;
  checkOutTime?: Date;
  note?: string;
  section?: string;
  employeeNames: string[];
  isActive: boolean;
  duration?: string;
  regularHours?: string;
  overtimeHours?: string;
}

interface Employee {
  id: string;
  name: string;
  centerId: string;
}

interface Center {
  id: string;
  name: string;
}

export default function TimeTrackingApp() {
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<string>('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [section, setSection] = useState('');

  // Calculate time duration
  const calculateDuration = (startTime: Date, endTime?: Date): string => {
    const end = endTime || new Date();
    const diffMs = end.getTime() - startTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  // Start time tracking
  const startTracking = () => {
    if (selectedEmployees.length === 0) {
      Alert.alert('Error', 'Please select at least one employee');
      return;
    }

    const newEntry: TimeEntry = {
      id: Date.now().toString(),
      checkInTime: new Date(),
      employeeNames: selectedEmployees,
      isActive: true,
      note,
      section,
    };

    setCurrentEntry(newEntry);
    setEntries(prev => [...prev, newEntry]);
  };

  // Stop time tracking
  const stopTracking = () => {
    if (!currentEntry) return;

    const updatedEntry = {
      ...currentEntry,
      checkOutTime: new Date(),
      isActive: false,
      duration: calculateDuration(currentEntry.checkInTime, new Date()),
    };

    // Calculate regular and overtime hours
    const totalMinutes = Math.floor((new Date().getTime() - currentEntry.checkInTime.getTime()) / 60000);
    const totalHours = totalMinutes / 60;
    const regularHours = Math.min(totalHours, 9);
    const overtimeHours = Math.max(0, totalHours - 9);

    updatedEntry.regularHours = regularHours.toFixed(2);
    updatedEntry.overtimeHours = overtimeHours.toFixed(2);

    setEntries(prev => prev.map(entry => 
      entry.id === currentEntry.id ? updatedEntry : entry
    ));
    setCurrentEntry(null);
    setNote('');
    setSection('');
    setSelectedEmployees([]);
  };

  // Load initial data (mock data for now)
  useEffect(() => {
    // Mock data - in real app this would come from your backend API
    setCenters([
      { id: '1', name: 'Main Office' },
      { id: '2', name: 'Warehouse' },
      { id: '3', name: 'Remote' },
    ]);

    setEmployees([
      { id: '1', name: 'John Doe', centerId: '1' },
      { id: '2', name: 'Jane Smith', centerId: '1' },
      { id: '3', name: 'Mike Johnson', centerId: '2' },
      { id: '4', name: 'Sarah Wilson', centerId: '2' },
    ]);
  }, []);

  const toggleEmployeeSelection = (employeeName: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeName) 
        ? prev.filter(name => name !== employeeName)
        : [...prev, employeeName]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pointage App</Text>
        <Text style={styles.subtitle}>Time Tracking</Text>
      </View>

      {/* Current Session Display */}
      {currentEntry && (
        <View style={styles.activeSession}>
          <Text style={styles.sessionTitle}>Active Session</Text>
          <Text style={styles.sessionTime}>
            Started: {currentEntry.checkInTime.toLocaleTimeString()}
          </Text>
          <Text style={styles.sessionDuration}>
            Duration: {calculateDuration(currentEntry.checkInTime)}
          </Text>
          <Text style={styles.sessionEmployees}>
            Employees: {currentEntry.employeeNames.join(', ')}
          </Text>
        </View>
      )}

      {/* Center Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Work Center</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {centers.map(center => (
            <TouchableOpacity
              key={center.id}
              style={[
                styles.centerButton,
                selectedCenter === center.id && styles.selectedCenter
              ]}
              onPress={() => setSelectedCenter(center.id)}
            >
              <Text style={[
                styles.centerText,
                selectedCenter === center.id && styles.selectedCenterText
              ]}>
                {center.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Employee Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Employees</Text>
        <View style={styles.employeeGrid}>
          {employees
            .filter(emp => !selectedCenter || emp.centerId === selectedCenter)
            .map(employee => (
            <TouchableOpacity
              key={employee.id}
              style={[
                styles.employeeButton,
                selectedEmployees.includes(employee.name) && styles.selectedEmployee
              ]}
              onPress={() => toggleEmployeeSelection(employee.name)}
            >
              <Text style={[
                styles.employeeText,
                selectedEmployees.includes(employee.name) && styles.selectedEmployeeText
              ]}>
                {employee.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Note and Section Input */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Work Details</Text>
        <TextInput
          style={styles.input}
          placeholder="Work section (optional)"
          value={section}
          onChangeText={setSection}
        />
        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Add a note (optional)"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {!currentEntry ? (
          <TouchableOpacity
            style={[styles.button, styles.startButton]}
            onPress={startTracking}
          >
            <Text style={styles.buttonText}>Start Tracking</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.stopButton]}
            onPress={stopTracking}
          >
            <Text style={styles.buttonText}>Stop Tracking</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Recent Entries */}
      {entries.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Entries</Text>
          {entries.slice(-5).reverse().map(entry => (
            <View key={entry.id} style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryDate}>
                  {entry.checkInTime.toLocaleDateString()}
                </Text>
                <Text style={[
                  styles.entryStatus,
                  entry.isActive ? styles.activeStatus : styles.completedStatus
                ]}>
                  {entry.isActive ? 'Active' : 'Completed'}
                </Text>
              </View>
              <Text style={styles.entryTime}>
                {entry.checkInTime.toLocaleTimeString()} - {' '}
                {entry.checkOutTime ? entry.checkOutTime.toLocaleTimeString() : 'Ongoing'}
              </Text>
              <Text style={styles.entryEmployees}>
                {entry.employeeNames.join(', ')}
              </Text>
              {entry.duration && (
                <Text style={styles.entryDuration}>Duration: {entry.duration}</Text>
              )}
              {entry.note && (
                <Text style={styles.entryNote}>Note: {entry.note}</Text>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: Platform.OS === 'ios' ? 44 : 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  activeSession: {
    backgroundColor: '#dbeafe',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8,
  },
  sessionTime: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  sessionDuration: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 4,
  },
  sessionEmployees: {
    fontSize: 14,
    color: '#374151',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  centerButton: {
    backgroundColor: '#white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  selectedCenter: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  centerText: {
    color: '#374151',
    fontWeight: '500',
  },
  selectedCenterText: {
    color: 'white',
  },
  employeeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  employeeButton: {
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 8,
  },
  selectedEmployee: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  employeeText: {
    color: '#374151',
    fontWeight: '500',
  },
  selectedEmployeeText: {
    color: 'white',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  noteInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  actionButtons: {
    marginBottom: 24,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#10b981',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  entryCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  entryStatus: {
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeStatus: {
    backgroundColor: '#dbeafe',
    color: '#2563eb',
  },
  completedStatus: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  entryTime: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  entryEmployees: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  entryDuration: {
    fontSize: 14,
    fontWeight: '500',
    color: '#059669',
    marginBottom: 4,
  },
  entryNote: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});