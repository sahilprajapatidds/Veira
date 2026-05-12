import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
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
        paddingHorizontal: horizontalScale(16),
        paddingTop: verticalScale(10),
        marginBottom: verticalScale(20),
    },
    backButton: {
        width: horizontalScale(48),
        height: horizontalScale(48),
        borderRadius: moderateScale(20),
        // backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    backIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        resizeMode: 'contain',
        // tintColor: '#1C1C1E',
    },
    headerTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(20),
        color: '#1C1C1E',
        marginLeft: horizontalScale(12),
    },
    contentScroll: {
        paddingHorizontal: horizontalScale(24),
        paddingTop: verticalScale(10),
    },
    description: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(14),
        color: '#475569',
        marginBottom: verticalScale(30),
        lineHeight: moderateScale(20),
    },
    inputContainer: {
        marginBottom: verticalScale(20),
    },
    label: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(14),
        color: '#1C1C1E',
        marginBottom: verticalScale(8),
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: verticalScale(56),
        backgroundColor: '#F8FAFC',
        borderRadius: moderateScale(12),
        paddingHorizontal: horizontalScale(16),
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    input: {
        flex: 1,
        fontFamily: 'InstrumentSans-Medium',
        fontSize: moderateScale(16),
        color: '#1C1C1E',
        height: '100%',
    },
    eyeIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        tintColor: '#94A3B8',
    },
    saveButton: {
        height: verticalScale(56),
        backgroundColor: '#F66390',
        borderRadius: moderateScale(12),
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: verticalScale(20),
        shadowColor: '#F66390',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    saveButtonText: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: moderateScale(16),
        color: '#FFFFFF',
    },
});
