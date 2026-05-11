import { StatusBar, StyleSheet, View, Text, TouchableOpacity, Image } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useNavigation } from "@react-navigation/native"
import { Background } from "../../component/background"
import { styles } from "./styles"

export const SendWarningAlertScreen = () => {
    const navigation = useNavigation<any>();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                {/* Header Back Button */}
                <View style={styles.headerContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
                        <Image
                            source={require('../../assets/images/back.png')}
                            style={styles.backIcon}
                        />
                    </TouchableOpacity>
                </View>

                {/* Main Content Area */}
                <View style={styles.content}>
                    <View style={styles.warningIconContainer}>
                        <Image source={require('../../assets/images/danger.png')} style={styles.warningIcon} />
                    </View>

                    <Text style={styles.title}>Send Warning Alert?</Text>
                    <Text style={styles.subtitle}>
                        This will send a discreet SMS with your live location to your trusted contacts, letting them know you feel uneasy.
                    </Text>

                    <View style={styles.card}>
                        <View style={styles.cardIconContainer}>
                            <Image source={require('../../assets/images/location.png')} style={styles.cardIcon} />
                        </View>
                        <View style={styles.cardTextContainer}>
                            <Text style={styles.cardTitle}>Live Location Shared</Text>
                            <Text style={styles.cardSubtitle}>Tracking starts automatically</Text>
                        </View>
                    </View>
                </View>

                {/* Bottom Action Area */}
                <View style={styles.bottomActions}>
                    <TouchableOpacity onPress={() => navigation.navigate('EmergencyAlert', { alertType: 'sos' })} style={styles.warnBtn} activeOpacity={0.8}>
                        <Text style={styles.warnBtnText}>Yes, Send SMS</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.exitBtn} activeOpacity={0.8} onPress={() => navigation.goBack()}>
                        <Text style={styles.exitBtnText}>Exit Activity</Text>
                    </TouchableOpacity>
                </View>

            </SafeAreaView>
        </View>
    );
};