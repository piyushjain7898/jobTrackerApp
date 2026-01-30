import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

const PRIMARY = '#5B5FEC';
const BG = '#F4F6FF';

const STATUSES = ['All', 'Applied', 'Interview', 'Assessment', 'Rejected'];

const statusColor = status => {
  switch (status) {
    case 'Applied': return '#4F6DFF';
    case 'Interview': return '#2ECC71';
    case 'Assessment': return '#F39C12';
    case 'Rejected': return '#E74C3C';
    default: return '#999';
  }
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [showAdd, setShowAdd] = useState(false);

  const [company, setCompany] = useState('');
  const [platform, setPlatform] = useState('');
  const [status, setStatus] = useState('Applied');
  const [date, setDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  /* ===== LOAD DATA ===== */
  useEffect(() => {
    loadData();
  }, []);

  /* ===== FILTER & SORT ===== */
  useEffect(() => {
    const filtered = applications
      .filter(app => {
        const matchSearch = app.company
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchTab =
          activeTab === 'All' || app.status === activeTab;
        return matchSearch && matchTab;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredApps(filtered);
  }, [applications, search, activeTab]);

  const loadData = async () => {
    const data = await AsyncStorage.getItem('applications');
    if (data) setApplications(JSON.parse(data));
  };

  const saveData = async data => {
    setApplications(data);
    await AsyncStorage.setItem('applications', JSON.stringify(data));
  };

  /* ===== ADD / UPDATE ===== */
  const resetForm = () => {
    setCompany('');
    setPlatform('');
    setStatus('Applied');
    setDate('');
    setEditId(null);
    setShowAdd(false);
  };

  const addApplication = () => {
    if (!company.trim()) return;

    if (editId) {
      saveData(
        applications.map(item =>
          item.id === editId
            ? { ...item, company, platform, status, date }
            : item
        )
      );
    } else {
      saveData([
        ...applications,
        {
          id: Date.now().toString(),
          company,
          platform,
          status,
          date: date || new Date().toDateString(),
        },
      ]);
    }
    resetForm();
  };

  const editApplication = item => {
    setCompany(item.company);
    setPlatform(item.platform);
    setStatus(item.status);
    setDate(item.date);
    setEditId(item.id);
    setShowAdd(true);
  };

  const confirmDelete = id => {
    Alert.alert(
      'Delete Application',
      'Are you sure you want to delete this?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            saveData(applications.filter(i => i.id !== id)),
        },
      ]
    );
  };

  const onDateChange = (e, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate.toDateString());
  };

  /* ===== ADD / EDIT SCREEN ===== */
  if (showAdd) {
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={PRIMARY} />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => setShowAdd(false)}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerText}>
            {editId ? 'Edit Application' : 'Add Application'}
          </Text>
          <View />
        </View>

        <View style={styles.form}>
          <TextInput
            placeholder="Company Name"
            style={styles.input}
            value={company}
            onChangeText={setCompany}
          />

          <TextInput
            placeholder="Platform (LinkedIn / Careers / Superset)"
            style={styles.input}
            value={platform}
            onChangeText={setPlatform}
          />

          <Text style={styles.label}>Status</Text>
          <View style={styles.statusRow}>
            {STATUSES.filter(s => s !== 'All').map(item => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.statusBtn,
                  status === item && {
                    backgroundColor: statusColor(item),
                  },
                ]}
                onPress={() => setStatus(item)}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === item && { color: '#fff' },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>
              {date || 'Select applied date'}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
            />
          )}

          <TouchableOpacity style={styles.addBtn} onPress={addApplication}>
            <Text style={styles.addText}>
              {editId ? 'UPDATE' : 'ADD'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  /* ===== MAIN SCREEN ===== */
  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={PRIMARY} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerText}>
            Job Tracker ({applications.length})
          </Text>
          <Text style={styles.headerSub}>
            Track your applications
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowAdd(true)}>
          <Icon name="add-circle" size={32} color="#fff" />
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Search company..."
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredApps}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Icon name="work-outline" size={48} color="#B0B0D5" />
            <Text style={styles.empty}>No applications yet</Text>
            <Text style={styles.emptySub}>
              Tap + to add your first job
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.company}</Text>
              <Text style={styles.sub}>Platform: {item.platform}</Text>
              <Text style={styles.sub}>Applied: {item.date}</Text>

              <View
                style={[
                  styles.badge,
                  { backgroundColor: statusColor(item.status) },
                ]}
              >
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => editApplication(item)}>
                <Icon name="edit" size={22} color={PRIMARY} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => confirmDelete(item.id)}>
                <Icon name="delete" size={22} color={PRIMARY} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* ===== ENHANCED BOTTOM TABS ===== */}
      <View style={styles.bottomTabs}>
        {STATUSES.map(tab => {
          const count =
            tab === 'All'
              ? applications.length
              : applications.filter(a => a.status === tab).length;

          const active = activeTab === tab;

          return (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabItem,
                active && styles.tabActive,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  active && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
              <View
                style={[
                  styles.countBadge,
                  active && { backgroundColor: '#fff' },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    active && { color: PRIMARY },
                  ]}
                >
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  header: {
    height: 78,
    backgroundColor: PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  headerSub: { color: '#EAEAFF', fontSize: 12 },

  form: { padding: 20 },

  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },

  label: { color: '#555', marginBottom: 6 },

  statusRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },

  statusBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#fff',
    margin: 4,
  },
  statusText: { fontSize: 12, color: '#555', fontWeight: '500' },

  dateBtn: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },

  dateText: { color: '#555' },

  addBtn: {
    backgroundColor: PRIMARY,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  addText: { color: '#fff', fontWeight: 'bold' },

  search: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 14,
    padding: 14,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    elevation: 4,
  },

  title: { fontSize: 16, fontWeight: 'bold', color: PRIMARY },
  sub: { fontSize: 13, color: '#777', marginTop: 4 },

  badge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },

  actions: { justifyContent: 'space-between' },

  emptyWrap: { alignItems: 'center', marginTop: 60 },
  empty: { fontSize: 16, fontWeight: '600', color: '#555', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#888', marginTop: 4 },

  bottomTabs: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#ddd',
  },

  tabItem: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },

  tabActive: {
    backgroundColor: PRIMARY,
  },

  tabText: { fontSize: 12, color: '#777' },
  tabTextActive: { color: '#fff', fontWeight: 'bold' },

  countBadge: {
    backgroundColor: '#EEE',
    borderRadius: 10,
    paddingHorizontal: 6,
    marginTop: 4,
  },
  countText: { fontSize: 11, color: '#555' },
});
