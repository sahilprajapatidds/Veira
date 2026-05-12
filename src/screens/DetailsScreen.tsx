import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { DetailsScreenNavigationProp, DetailsScreenRouteProp } from '../navigation/types';

export const DetailsScreen = () => {
  const navigation = useNavigation<DetailsScreenNavigationProp>();
  const route = useRoute<DetailsScreenRouteProp>();

  const { itemId, otherParam } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Details Screen</Text>
      <Text style={styles.text}>Item ID: {itemId}</Text>
      {otherParam && <Text style={styles.text}>Other Param: {otherParam}</Text>}
      
      <View style={styles.buttonContainer}>
        <Button title="Go to Home" onPress={() => navigation.navigate('MainTabs', { screen: 'HomeTab' })} />
        <View style={{ height: 10 }} />
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  text: {
    fontSize: 16,
    marginBottom: 10,
    color: '#666',
  },
  buttonContainer: {
    marginTop: 20,
    width: '80%',
  },
});
