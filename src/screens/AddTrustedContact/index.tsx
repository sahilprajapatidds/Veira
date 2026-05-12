import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { Background } from '../../component/background';
import { Header } from '../../component/Header';
import { verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

type AddTrustedContactNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddTrustedContact'>;

export const AddTrustedContact = () => {
    const navigation = useNavigation<AddTrustedContactNavigationProp>();

    const handleContinue = () => {
        navigation.navigate('CustomizeMessage');
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const handleAddContact = () => {
        navigation.navigate('AddContact');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            <SafeAreaView style={{ flex: 1,marginTop: verticalScale(10) }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>
                    <ScrollView contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
                        <Header handleBack={handleBack} />

                        <Text style={styles.title}>Add Trusted Contacts</Text>
                        <Text style={styles.subtitle}>
                            Choose the people you trust to stay informed during your activities.
                        </Text>

                        {/* Centered Image and Empty State Text */}
                        <View style={styles.centerContent}>
                            <Image 
                                source={require('../../assets/images/people.png')} 
                                style={styles.peopleImage} 
                            />
                            <Text style={styles.emptyStateText}>
                                No contacts added yet.{'\n'}Add someone you trust.
                            </Text>
                        </View>

                        {/* Bottom Actions */}
                        <View style={styles.bottomActions}>
                            <TouchableOpacity style={styles.btnAddContact} onPress={handleAddContact} activeOpacity={0.7}>
                                <Text style={styles.btnAddContactText}>+ Add Contact</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.btnContinue} onPress={handleContinue} activeOpacity={0.7}>
                                <Text style={styles.btnContinueText}>Continue</Text>
                            </TouchableOpacity>
                        </View>
                        
                    </ScrollView>
            </SafeAreaView>
        </View>
    );
};
