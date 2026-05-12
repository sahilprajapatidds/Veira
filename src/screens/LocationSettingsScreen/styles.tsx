import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff8fa',
    },
    safeArea: {
        flex: 1,
    },
    backgroundContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: -1,
    },
    headerWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: verticalScale(10),
        paddingHorizontal: horizontalScale(16),
        marginBottom: verticalScale(40),
    },
     greenDotContainer: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        borderRadius: moderateScale(10),
        backgroundColor: 'rgba(45, 170, 70, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: horizontalScale(10),
    },
    greenDot: {
        width: horizontalScale(10),
        height: horizontalScale(10),
        borderRadius: moderateScale(5),
        backgroundColor: '#2DAA46',
    },
    redDotContainer: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        borderRadius: moderateScale(10),
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: horizontalScale(10),
    },
    redDot: {
        width: horizontalScale(10),
        height: horizontalScale(10),
        borderRadius: moderateScale(5),
        backgroundColor: '#EF4444',
    },
    backButton: {
        marginRight: horizontalScale(20),
    },
    backIcon: {
        width: horizontalScale(48),
        height: horizontalScale(48),
        resizeMode: 'contain',
    },
    headerTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(24),
        color: '#1C1C1E',
    },
    contentContainer: {
        paddingHorizontal: horizontalScale(16),
        paddingBottom: verticalScale(40),
    },
    statusCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(15),
        borderWidth: 1,
        borderColor: 'rgba(148, 163, 184, 0.2)',
        padding: horizontalScale(20),
        marginBottom: verticalScale(20),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    statusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusIconContainer: {
        width: horizontalScale(40),
        height: horizontalScale(40),
        borderRadius: moderateScale(20),
        backgroundColor: '#2DAA46',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: horizontalScale(14),
    },
    statusIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        resizeMode: 'contain',
        tintColor: '#FFFFFF',
    },
    statusTextContainer: {
        flex: 1,
    },
    statusTitle: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: moderateScale(14),
        color: '#1C1C1E',
        marginBottom: verticalScale(2),
    },
    statusSubtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(12),
        color: '#475569',
    },
    statusIndicator: {
        width: horizontalScale(8),
        height: horizontalScale(8),
        borderRadius: moderateScale(4),
        backgroundColor: '#2DAA46',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: verticalScale(24),
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: horizontalScale(40),
        height: horizontalScale(40),
        borderRadius: moderateScale(20),
        backgroundColor: '#F66390',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: horizontalScale(16),
    },
    itemIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        resizeMode: 'contain',
        tintColor: '#FFFFFF',
    },
    textContainer: {
        flex: 1,
    },
    itemTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(14),
        color: '#1C1C1E',
        marginBottom: verticalScale(2),
    },
    itemSubtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(12),
        color: '#475569',
    },
    switch: {
        transform: [{ scaleX: horizontalScale(0.8) }, { scaleY: horizontalScale(0.8) }],
    }
});
