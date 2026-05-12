import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

const { height } = Dimensions.get('window');

export interface Country {
  name: string;
  code: string;
  flag: string;
}

export const countries: Country[] = [
  { name: 'India', code: '+91', flag: '🇮🇳' },
  { name: 'United States', code: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { name: 'Canada', code: '+1', flag: '🇨🇦' },
  { name: 'Australia', code: '+61', flag: '🇦🇺' },
  { name: 'Germany', code: '+49', flag: '🇩🇪' },
  { name: 'France', code: '+33', flag: '🇫🇷' },
  { name: 'Japan', code: '+81', flag: '🇯🇵' },
  { name: 'China', code: '+86', flag: '🇨🇳' },
  { name: 'Brazil', code: '+55', flag: '🇧🇷' },
  { name: 'Singapore', code: '+65', flag: '🇸🇬' },
  { name: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
  { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦' },
  { name: 'South Africa', code: '+27', flag: '🇿🇦' },
  { name: 'Mexico', code: '+52', flag: '🇲🇽' },
  { name: 'Italy', code: '+39', flag: '🇮🇹' },
  { name: 'Spain', code: '+34', flag: '🇪🇸' },
  { name: 'Russia', code: '+7', flag: '🇷🇺' },
  { name: 'South Korea', code: '+82', flag: '🇰🇷' },
];

interface CountryModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (country: Country) => void;
}

export const CountryModal: React.FC<CountryModalProps> = ({ visible, onClose, onSelect }) => {
  const [search, setSearch] = useState('');
  const [filteredCountries, setFilteredCountries] = useState(countries);

  useEffect(() => {
    if (search.trim() === '') {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter(
        (country) =>
          country.name.toLowerCase().includes(search.toLowerCase()) ||
          country.code.includes(search)
      );
      setFilteredCountries(filtered);
    }
  }, [search]);

  const renderItem = ({ item }: { item: Country }) => (
    <TouchableOpacity
      style={styles.countryItem}
      onPress={() => {
        onSelect(item);
        onClose();
        setSearch('');
      }}
      activeOpacity={0.7}
    >
      <View style={styles.flagContainer}>
        <Text style={styles.flagText}>{item.flag}</Text>
      </View>
      <Text style={styles.countryName}>{item.name}</Text>
      <Text style={styles.countryCode}>{item.code}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity 
          style={styles.dismissArea} 
          activeOpacity={1} 
          onPress={onClose} 
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalContent}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Select Country</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search country or code"
              placeholderTextColor="rgba(0, 0, 0, 0.4)"
              value={search}
              onChangeText={setSearch}
              autoFocus={false}
            />
          </View>

          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.name}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No country found</Text>
              </View>
            }
          />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: moderateScale(25),
    borderTopRightRadius: moderateScale(25),
    height: height * 0.75,
    paddingHorizontal: horizontalScale(20),
  },
  handle: {
    width: horizontalScale(40),
    height: verticalScale(5),
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: verticalScale(20),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'InstrumentSans-Bold',
    color: '#000000',
  },
  closeButton: {
    padding: moderateScale(5),
  },
  closeText: {
    fontSize: moderateScale(14),
    fontFamily: 'InstrumentSans-Medium',
    color: '#F66390',
  },
  searchContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(15),
    marginBottom: verticalScale(15),
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    height: verticalScale(45),
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(15),
    color: '#000000',
  },
  listContent: {
    paddingBottom: verticalScale(30),
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(15),
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  flagContainer: {
    width: horizontalScale(40),
    alignItems: 'center',
  },
  flagText: {
    fontSize: moderateScale(24),
  },
  countryName: {
    flex: 1,
    fontSize: moderateScale(16),
    fontFamily: 'InstrumentSans-Medium',
    color: '#1E293B',
    marginLeft: horizontalScale(10),
  },
  countryCode: {
    fontSize: moderateScale(16),
    fontFamily: 'InstrumentSans-SemiBold',
    color: '#64748B',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: verticalScale(50),
  },
  emptyText: {
    fontSize: moderateScale(16),
    fontFamily: 'InstrumentSans-Regular',
    color: '#94A3B8',
  },
});
