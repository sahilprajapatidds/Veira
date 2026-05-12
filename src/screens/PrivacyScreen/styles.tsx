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
    },
    privacyItem: {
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
