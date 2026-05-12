import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, Image, Switch, ScrollView, Alert } from 'react-native';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Background } from '../../component/background';
import { styles } from './styles';
import { RootState } from '../../store/rootReducer';
import { updateSettingsRequest, setLocalSettings } from '../../store/slices/settingsSlice';

const PrivacyItem = React.memo(({
    icon,
    title,
    subtitle,
    value,
    onToggle
}: {
    icon: any,
    title: string,
    subtitle: string,
    value: boolean,
    onToggle: () => void
}) => (
    <View style={styles.privacyItem}>
        <View style={styles.itemLeft}>
            <View style={styles.iconContainer}>
                <Image source={icon} style={styles.itemIcon} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>{title}</Text>
                <Text style={styles.itemSubtitle}>{subtitle}</Text>
            </View>
        </View>
        <Switch
            trackColor={{ false: '#767577', true: '#F66390' }}
            thumbColor={value ? '#FFFFFF' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={onToggle}
            value={value}
            style={styles.switch}
        />
    </View>
));

export const PrivacyScreen = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { privacy, error } = useSelector((state: RootState) => state.settings);

    React.useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Privacy Update Error',
                text2: error
            });
        }
    }, [error]);

    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

    const [localPrivacy, setLocalPrivacy] = React.useState({
        share_location_with_contacts: isTruthy(privacy?.share_location_with_contacts),
        show_on_map: isTruthy(privacy?.show_on_map),
        hide_profile: isTruthy(privacy?.hide_profile),
        usage_analytics: isTruthy(privacy?.usage_analytics),
    });

    React.useEffect(() => {
        if (privacy) {
            setLocalPrivacy({
                share_location_with_contacts: isTruthy(privacy.share_location_with_contacts),
                show_on_map: isTruthy(privacy.show_on_map),
                hide_profile: isTruthy(privacy.hide_profile),
                usage_analytics: isTruthy(privacy.usage_analytics),
            });
        }
    }, [privacy]);

    const toggleSetting = React.useCallback((setting: keyof typeof localPrivacy) => {
        const nextVal = !localPrivacy[setting];
        const updatedLocal = { ...localPrivacy, [setting]: nextVal };

        setLocalPrivacy(updatedLocal);

        const apiPayload: any = {
            share_location_with_contacts: updatedLocal.share_location_with_contacts ? 1 : 0,
            show_on_map: updatedLocal.show_on_map ? 1 : 0,
            hide_profile: updatedLocal.hide_profile ? 1 : 0,
            usage_analytics: updatedLocal.usage_analytics ? 1 : 0,
        };

        dispatch(setLocalSettings({ category: 'privacy', settings: apiPayload }));
        dispatch(updateSettingsRequest({ category: 'privacy', settings: apiPayload }));
    }, [localPrivacy, dispatch]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                {/* Header Container */}
                <View style={styles.headerWrapper}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Image source={require('../../assets/images/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Privacy</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
                    <PrivacyItem
                        icon={require('../../assets/images/location.png')}
                        title="Share Location with Contacts"
                        subtitle="Allow trusted contacts to see your location"
                        value={localPrivacy.share_location_with_contacts}
                        onToggle={() => toggleSetting('share_location_with_contacts')}
                    />

                    <PrivacyItem
                        icon={require('../../assets/images/eye.png')}
                        title="Show on Map"
                        subtitle="Be visible to your trusted contacts on map"
                        value={localPrivacy.show_on_map}
                        onToggle={() => toggleSetting('show_on_map')}
                    />

                    <PrivacyItem
                        icon={require('../../assets/images/eye-slash.png')}
                        title="Hide Profile"
                        subtitle="Hide your profile from search"
                        value={localPrivacy.hide_profile}
                        onToggle={() => toggleSetting('hide_profile')}
                    />

                    <PrivacyItem
                        icon={require('../../assets/images/shield-tick.png')}
                        title="Usage Analytics"
                        subtitle="Help improve Veira with anonymous data"
                        value={localPrivacy.usage_analytics}
                        onToggle={() => toggleSetting('usage_analytics')}
                    />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
