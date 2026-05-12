import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { horizontalScale, verticalScale, moderateScale } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

const tabBarIcons: any = {
    HomeTab: require('../assets/images/home.png'),
    ActivityTab: require('../assets/images/activity.png'),
    LocationTab: require('../assets/images/location.png'),
    ContactsTab: require('../assets/images/users.png'),
    SettingsTab: require('../assets/images/setting.png'),
};

const tabBarNames: any = {
    HomeTab: 'home',
    ActivityTab: 'Activity',
    LocationTab: 'Location',
    ContactsTab: 'Contacts',
    SettingsTab: 'Settings',
};

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
    const insets = useSafeAreaInsets();
    
    return (
        <View style={[styles.tabContainer, { paddingBottom: Math.max(insets.bottom, verticalScale(15)) }]}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                const onLongPress = () => {
                    navigation.emit({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                };

                return (
                    <TouchableOpacity
                        key={route.key}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel}
                        onPress={onPress}
                        onLongPress={onLongPress}
                        activeOpacity={0.8}
                        style={[
                            styles.tabItem,
                            isFocused && styles.tabItemActive
                        ]}
                    >
                        <Image
                            source={tabBarIcons[route.name]}
                            style={[
                                styles.icon,
                                { tintColor: isFocused ? '#FFFFFF' : '#666666' }
                            ]}
                        />
                        {isFocused && (
                            <Text style={styles.tabLabel}>
                                {tabBarNames[route.name]}
                            </Text>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        justifyContent: 'space-around',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingTop: verticalScale(12),
        paddingHorizontal: horizontalScale(10),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 15,
    },
    tabItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: verticalScale(44),
        paddingHorizontal: horizontalScale(10),
        borderRadius: moderateScale(22),
    },
    tabItemActive: {
        backgroundColor: '#F66390',
        paddingHorizontal: horizontalScale(16),
    },
    icon: {
        width: moderateScale(22),
        height: moderateScale(22),
        resizeMode: 'contain',
    },
    tabLabel: {
        color: '#FFFFFF',
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(13),
        marginLeft: horizontalScale(8),
        textTransform: 'capitalize'
    },
});
