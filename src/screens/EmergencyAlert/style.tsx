import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#D1483D', // Emergency Red
        alignItems: 'center',
    },
    centerGroup: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: horizontalScale(32),
        width: '100%',
        marginTop: verticalScale(-80), // offset to visually center slightly above absolute middle
    },
    iconBoxWrapper: {
        marginBottom: verticalScale(24),
        justifyContent: 'center',
        alignItems: 'center',
        // Optional subtle pulse styling can be handled via animation in index.tsx
    },
    iconBox: {
        width: horizontalScale(64),
        height: horizontalScale(64),
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(20),
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    iconImage: {
        width: horizontalScale(32),
        height: horizontalScale(32),
        tintColor: 'rgba(209, 72, 61, 0.5)', // Same red but faded per design, or use original
        resizeMode: 'contain',
    },
    sendingText: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(22),
        color: '#FFFFFF',
        marginBottom: verticalScale(12),
        textAlign: 'center',
        letterSpacing: -0.4,
    },
    timerText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: moderateScale(72),
        color: '#FFFFFF',
        marginBottom: verticalScale(16),
        textAlign: 'center',
        letterSpacing: -2,
    },
    subtitleText: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(14),
        color: '#FFFFFF',
        textAlign: 'center',
        lineHeight: 20,
        marginHorizontal: horizontalScale(16),
    },
    bottomWrapper: {
        position: 'absolute',
        bottom: verticalScale(40),
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    btnCancel: {
        width: horizontalScale(361),
        height: verticalScale(56),
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(15),
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnCancelText: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(16),
        color: '#D1483D',
    },
});
